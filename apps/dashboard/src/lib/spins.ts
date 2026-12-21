/**
 * 360° spins on the server (Hair Studio). A spin turns an approved look into
 * a turntable view in three steps, because a video takes minutes and a
 * request can't wait that long:
 *
 * 1. startSpinJob: charge, then ask the video model (Vercel AI Gateway) for
 *    an orbit around the model. Returns at once with the job id.
 * 2. checkSpinJob: asked every few seconds by the owner's browser. When the
 *    video is done it is copied into the business's media folder.
 * 3. finishSpinJob: the browser cuts the video into 36 frames (as it does for
 *    an uploaded turntable video) and uploads them; the server removes each
 *    frame's background (fal.ai BiRefNet) and the spin is ready to approve.
 *
 * Any failure after the charge refunds it. See docs/hair-studio-looks.md.
 * Server only: uses the service role for the job row, the ledger and storage.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { experimental_getVideoStatus, experimental_startVideo, gateway } from "ai";
import { SPIN_PRICE_CENTS } from "@glamsite/shared/credits";
import {
  DEFAULT_SPIN_VIDEO_MODEL,
  SPIN_VIDEO_SECONDS,
  framesBelongToBusiness,
  spinPrompt,
  type OpenSpin,
  type SpinState,
} from "@glamsite/shared/looks";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { getSupabaseUrl } from "@glamsite/shared/supabase/env";
import { fetchBytes, removeBackground, upload } from "./looks";
import { SITE_MEDIA_BUCKET } from "./media";

/** Give up on a video that hasn't arrived after this long, and refund. */
const VIDEO_TIMEOUT_MS = 20 * 60 * 1000;
/** Background removals running at once while cutting out frames. */
const CUT_OUT_CONCURRENCY = 6;

function spinModel(): string {
  return process.env.SPIN_VIDEO_MODEL?.trim() || DEFAULT_SPIN_VIDEO_MODEL;
}

const REFUNDED = "Couldn't make the 360° spin this time. Your credit has been returned.";

async function failAndRefund(businessId: string, jobId: string, reason: string): Promise<void> {
  const admin = createAdminClient();
  console.error("[spins] job failed", jobId, reason);
  const { data: marked } = await admin
    .from("look_jobs")
    .update({ status: "failed", error: reason.slice(0, 500), updated_at: new Date().toISOString() })
    .eq("id", jobId)
    .eq("business_id", businessId)
    .eq("status", "working")
    .select("id");
  if (!marked?.length) return; // already finished or failed elsewhere
  const { error } = await admin.from("ai_credit_entries").insert({
    business_id: businessId,
    kind: "look_refund",
    amount_cents: SPIN_PRICE_CENTS,
    look_job_id: jobId,
  });
  if (error && error.code !== "23505") console.error("[spins] refund failed", jobId, error);
}

/**
 * The picture the video starts from. A look's cut-out has no background, so
 * prefer the AI portrait it was cut from (same model, plain studio backdrop);
 * otherwise use the product photo as it is.
 */
async function spinSource(businessId: string, productId: string, thumbnailUrl: string): Promise<string> {
  const admin = createAdminClient();
  const { data: look } = await admin
    .from("look_jobs")
    .select("id")
    .eq("business_id", businessId)
    .eq("product_id", productId)
    .eq("kind", "look")
    .eq("status", "approved")
    .eq("look_url", thumbnailUrl)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (look) {
    const storage = admin.storage.from(SITE_MEDIA_BUCKET);
    const { data: files } = await storage.list(`${businessId}/looks`, { search: `${look.id}-raw` });
    const raw = files?.find((file) => file.name.startsWith(`${look.id}-raw.`));
    if (raw) return storage.getPublicUrl(`${businessId}/looks/${raw.name}`).data.publicUrl;
  }
  return thumbnailUrl;
}

/** Charges one spin and starts the orbit video. The caller has checked ownership. */
export async function startSpinJob(input: {
  businessId: string;
  productId: string;
  productName: string;
  thumbnailUrl: string;
}): Promise<{ ok: true; jobId: string } | { ok: false; error: string }> {
  const admin = createAdminClient();
  const model = spinModel();
  const sourceUrl = await spinSource(input.businessId, input.productId, input.thumbnailUrl);

  const { data: job, error: jobError } = await admin
    .from("look_jobs")
    .insert({ business_id: input.businessId, product_id: input.productId, source_url: sourceUrl, model, kind: "spin" })
    .select("id")
    .single();
  if (jobError || !job) {
    console.error("[spins] create job failed", jobError);
    return { ok: false, error: "Couldn't start the 360° spin. Please try again." };
  }
  const jobId = job.id as string;

  const { data: charged, error: chargeError } = await admin.rpc("charge_ai_credits", {
    p_business_id: input.businessId,
    p_amount_cents: SPIN_PRICE_CENTS,
    p_look_job_id: jobId,
  });
  if (chargeError || charged !== true) {
    if (chargeError) console.error("[spins] charge failed", chargeError);
    await admin
      .from("look_jobs")
      .update({ status: "failed", error: chargeError ? "charge failed" : "not enough credits", updated_at: new Date().toISOString() })
      .eq("id", jobId);
    return chargeError
      ? { ok: false, error: "Couldn't start the 360° spin. Please try again." }
      : { ok: false, error: "You're out of AI look credits. Add more on the AI credits page." };
  }

  try {
    const image = await fetchBytes(sourceUrl);
    const started = await experimental_startVideo({
      model: gateway.video(model),
      prompt: { image, text: spinPrompt(input.productName) },
      aspectRatio: "9:16",
      duration: SPIN_VIDEO_SECONDS,
      generateAudio: false,
      maxRetries: 1,
    });
    const { error } = await admin
      .from("look_jobs")
      .update({ video_operation: started.operation, updated_at: new Date().toISOString() })
      .eq("id", jobId);
    if (error) throw new Error(`save operation failed: ${error.message}`);
    return { ok: true, jobId };
  } catch (error) {
    await failAndRefund(input.businessId, jobId, error instanceof Error ? error.message : String(error));
    return { ok: false, error: REFUNDED };
  }
}

type SpinRow = {
  id: string;
  status: string;
  model: string;
  video_operation: unknown;
  video_url: string | null;
  frames: string[] | null;
  created_at: string;
};

async function readSpin(businessId: string, jobId: string): Promise<SpinRow | null> {
  const { data } = await createAdminClient()
    .from("look_jobs")
    .select("id, status, model, video_operation, video_url, frames, created_at")
    .eq("id", jobId)
    .eq("business_id", businessId)
    .eq("kind", "spin")
    .maybeSingle();
  return (data as SpinRow | null) ?? null;
}

function stateOf(job: SpinRow): SpinState | null {
  if (job.status === "ready" || job.status === "approved") return { state: "ready", frames: job.frames ?? [] };
  if (job.status !== "working") return { state: "failed", error: job.status === "failed" ? REFUNDED : "That spin was discarded." };
  if (job.video_url) return { state: "video", videoUrl: job.video_url };
  return null;
}

/** Asks the video model whether the orbit is finished; stores it when it is. */
export async function checkSpinJob(businessId: string, jobId: string): Promise<SpinState> {
  const job = await readSpin(businessId, jobId);
  if (!job) return { state: "failed", error: "That spin no longer exists." };
  const known = stateOf(job);
  if (known) return known;

  if (!job.video_operation) {
    if (Date.now() - Date.parse(job.created_at) > 60_000) {
      await failAndRefund(businessId, jobId, "video never started");
      return { state: "failed", error: REFUNDED };
    }
    return { state: "working" };
  }

  try {
    const status = await experimental_getVideoStatus(gateway.video(job.model), {
      operation: job.video_operation as Parameters<typeof experimental_getVideoStatus>[1]["operation"],
      maxRetries: 1,
    });
    if (status.status === "pending") {
      if (Date.now() - Date.parse(job.created_at) > VIDEO_TIMEOUT_MS) {
        await failAndRefund(businessId, jobId, "video timed out");
        return { state: "failed", error: REFUNDED };
      }
      return { state: "working" };
    }
    if (status.status === "error") throw new Error(`video failed: ${status.error}`);

    const video = status.videos[0];
    if (!video || video.type === "uploaded") throw new Error("the model returned no video");
    const bytes =
      video.type === "url"
        ? await fetchBytes(video.url)
        : video.type === "base64"
          ? Uint8Array.from(Buffer.from(video.data, "base64"))
          : video.data;
    const videoUrl = await upload(`${businessId}/looks/${jobId}.mp4`, bytes, video.mediaType || "video/mp4", true);
    await createAdminClient()
      .from("look_jobs")
      .update({ video_url: videoUrl, updated_at: new Date().toISOString() })
      .eq("id", jobId)
      .eq("business_id", businessId);
    return { state: "video", videoUrl };
  } catch (error) {
    await failAndRefund(businessId, jobId, error instanceof Error ? error.message : String(error));
    return { state: "failed", error: REFUNDED };
  }
}

async function mapLimited<T, R>(items: readonly T[], limit: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await fn(items[index], index);
      }
    }),
  );
  return results;
}

/**
 * Removes the background from the frames the browser cut from the video and
 * marks the spin ready for the owner to approve.
 */
export async function finishSpinJob(businessId: string, jobId: string, frameUrls: string[]): Promise<SpinState> {
  const job = await readSpin(businessId, jobId);
  if (!job) return { state: "failed", error: "That spin no longer exists." };
  const known = stateOf(job);
  if (known && known.state !== "video") return known;
  if (!job.video_url) return { state: "working" };
  if (!framesBelongToBusiness(frameUrls, getSupabaseUrl() ?? "", businessId)) {
    return { state: "failed", error: "Those frames can't be used." };
  }

  try {
    const frames = await mapLimited(frameUrls, CUT_OUT_CONCURRENCY, async (url, index) => {
      const cutOut = await removeBackground(url);
      return upload(`${businessId}/looks/${jobId}/spin-${String(index).padStart(2, "0")}.webp`, cutOut, "image/webp", true);
    });
    const { error } = await createAdminClient()
      .from("look_jobs")
      .update({ status: "ready", frames, updated_at: new Date().toISOString() })
      .eq("id", jobId)
      .eq("business_id", businessId)
      .eq("status", "working");
    if (error) throw new Error(`save frames failed: ${error.message}`);
    return { state: "ready", frames };
  } catch (error) {
    await failAndRefund(businessId, jobId, error instanceof Error ? error.message : String(error));
    return { state: "failed", error: REFUNDED };
  }
}

/** Latest unfinished or unapproved spin per product, so a reopened form picks up where it left off. */
export async function openSpins(
  supabase: SupabaseClient,
  businessId: string,
): Promise<Record<string, OpenSpin>> {
  const { data } = await supabase
    .from("look_jobs")
    .select("id, product_id, status, model, video_operation, video_url, frames, created_at")
    .eq("business_id", businessId)
    .eq("kind", "spin")
    .in("status", ["working", "ready"])
    .order("created_at", { ascending: false })
    .limit(50);
  const open: Record<string, OpenSpin> = {};
  for (const row of (data ?? []) as Array<SpinRow & { product_id: string }>) {
    if (open[row.product_id]) continue;
    open[row.product_id] = { jobId: row.id, ...(stateOf(row) ?? { state: "working" }) };
  }
  return open;
}
