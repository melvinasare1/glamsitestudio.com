/**
 * "Create look" on the server: wig photo → AI picture of a person wearing it
 * (Vercel AI Gateway) → background removed (fal.ai BiRefNet) → saved to the
 * business's own folder in site-media. Paid with AI look credits; a failure
 * after the charge refunds it. See docs/hair-studio-looks.md.
 *
 * Server only: uses the service role for the job row, the ledger and storage.
 */
import { generateText } from "ai";
import { LOOK_PRICE_CENTS } from "@glamsite/shared/credits";
import { DEFAULT_LOOK_IMAGE_MODEL, LOOK_BACKGROUND_REMOVAL_URL, lookPrompt } from "@glamsite/shared/looks";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { SITE_MEDIA_BUCKET } from "./media";

export type LookOutcome =
  | { ok: true; jobId: string; lookUrl: string }
  | { ok: false; error: string };

const CACHE_CONTROL = "31536000";

/** Both keys must be set in the dashboard's environment before looks can run. */
export function looksConfigured(): boolean {
  const gateway = Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);
  return gateway && Boolean(process.env.FAL_KEY);
}

function lookModel(): string {
  return process.env.LOOK_IMAGE_MODEL?.trim() || DEFAULT_LOOK_IMAGE_MODEL;
}

export async function fetchBytes(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`download failed (${response.status})`);
  return new Uint8Array(await response.arrayBuffer());
}

export async function upload(path: string, bytes: Uint8Array, contentType: string, upsert = false): Promise<string> {
  const storage = createAdminClient().storage.from(SITE_MEDIA_BUCKET);
  const { error } = await storage.upload(path, bytes, { contentType, cacheControl: CACHE_CONTROL, upsert });
  if (error) throw new Error(`upload failed: ${error.message}`);
  return storage.getPublicUrl(path).data.publicUrl;
}

/** Asks the image model for a person wearing the wig in the photo. */
async function generatePortrait(sourceUrl: string, productName: string): Promise<{ bytes: Uint8Array; mediaType: string }> {
  const result = await generateText({
    model: lookModel(),
    messages: [
      {
        role: "user",
        content: [
          { type: "image", image: new URL(sourceUrl) },
          { type: "text", text: lookPrompt(productName) },
        ],
      },
    ],
    providerOptions: { google: { imageConfig: { aspectRatio: "3:4" } } },
    maxRetries: 1,
  });
  const image = result.files.find((file) => file.mediaType?.startsWith("image/"));
  if (!image) throw new Error("the model returned no image");
  return { bytes: image.uint8Array, mediaType: image.mediaType };
}

/** Removes the background with fal's BiRefNet (Portrait), returning a WebP cut-out. */
export async function removeBackground(imageUrl: string): Promise<Uint8Array> {
  const response = await fetch(LOOK_BACKGROUND_REMOVAL_URL, {
    method: "POST",
    headers: { Authorization: `Key ${process.env.FAL_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ image_url: imageUrl, model: "Portrait", output_format: "webp" }),
  });
  if (!response.ok) throw new Error(`background removal failed (${response.status})`);
  const body = (await response.json()) as { image?: { url?: string } };
  if (!body.image?.url) throw new Error("background removal returned no image");
  return fetchBytes(body.image.url);
}

/**
 * Creates a job, charges one look, makes the picture and stores the cut-out.
 * The caller has already checked the owner owns the product.
 */
export async function runLookJob(input: {
  businessId: string;
  productId: string;
  productName: string;
  sourceUrl: string;
}): Promise<LookOutcome> {
  const admin = createAdminClient();
  const model = lookModel();

  const { data: job, error: jobError } = await admin
    .from("look_jobs")
    .insert({ business_id: input.businessId, product_id: input.productId, source_url: input.sourceUrl, model })
    .select("id")
    .single();
  if (jobError || !job) {
    console.error("[looks] create job failed", jobError);
    return { ok: false, error: "Couldn't start the look. Please try again." };
  }
  const jobId = job.id as string;
  const finish = (patch: Record<string, unknown>) =>
    admin.from("look_jobs").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", jobId).eq("business_id", input.businessId);

  const { data: charged, error: chargeError } = await admin.rpc("charge_ai_credits", {
    p_business_id: input.businessId,
    p_amount_cents: LOOK_PRICE_CENTS,
    p_look_job_id: jobId,
  });
  if (chargeError || charged !== true) {
    if (chargeError) console.error("[looks] charge failed", chargeError);
    await finish({ status: "failed", error: chargeError ? "charge failed" : "not enough credits" });
    return chargeError
      ? { ok: false, error: "Couldn't start the look. Please try again." }
      : { ok: false, error: "You're out of AI look credits. Add more on the AI credits page." };
  }

  try {
    const portrait = await generatePortrait(input.sourceUrl, input.productName);
    const extension = portrait.mediaType.split("/")[1]?.replace("jpeg", "jpg") || "png";
    const rawUrl = await upload(`${input.businessId}/looks/${jobId}-raw.${extension}`, portrait.bytes, portrait.mediaType);
    const cutOut = await removeBackground(rawUrl);
    const lookUrl = await upload(`${input.businessId}/looks/${jobId}.webp`, cutOut, "image/webp");
    await finish({ status: "ready", look_url: lookUrl });
    return { ok: true, jobId, lookUrl };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[looks] job failed", jobId, message);
    await finish({ status: "failed", error: message.slice(0, 500) });
    const { error: refundError } = await admin.from("ai_credit_entries").insert({
      business_id: input.businessId,
      kind: "look_refund",
      amount_cents: LOOK_PRICE_CENTS,
      look_job_id: jobId,
    });
    if (refundError && refundError.code !== "23505") console.error("[looks] refund failed", jobId, refundError);
    return { ok: false, error: "Couldn't make the look this time. Your credit has been returned." };
  }
}
