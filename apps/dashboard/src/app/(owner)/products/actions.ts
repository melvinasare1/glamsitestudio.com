"use server";

import { revalidatePath } from "next/cache";
import { dbError, fail, ownerContext, type ActionResult } from "@/lib/business";
import { looksConfigured, runLookJob } from "@/lib/looks";
import { checkSpinJob, finishSpinJob, startSpinJob } from "@/lib/spins";
import { moveRow, parsePrice } from "@/lib/order";
import { usesAiCredits } from "@glamsite/shared/credits";
import { canCreateLook, type SpinState } from "@glamsite/shared/looks";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import type { ProductDetail } from "@glamsite/shared/types";

export type ProductInput = {
  id?: string;
  name: string;
  description: string;
  category: string;
  price: string;
  /** Empty means free delivery. */
  deliveryFee: string;
  thumbnailUrl: string;
  spinFrames: string[];
  details: ProductDetail[];
  isActive: boolean;
};

const MAX_SPIN_FRAMES = 72;
const MAX_DETAILS = 12;

const done = (): ActionResult => {
  revalidatePath("/products");
  return { ok: true };
};

export async function saveProduct(input: ProductInput): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const name = input.name.trim().slice(0, 120);
  if (!name) return fail("Give the product a name.");
  const price = parsePrice(input.price);
  if (!price.ok || price.cents == null) return fail("Enter the price as a number, like 45 or 45.50.");

  const deliveryFee = parsePrice(input.deliveryFee);
  if (!deliveryFee.ok) return fail("Enter the delivery fee as a number, like 5 or 4.50, or leave it empty for free delivery.");

  const row = {
    name,
    description: input.description.trim().slice(0, 600),
    category: input.category.trim().slice(0, 80),
    price_cents: price.cents,
    delivery_fee_cents: deliveryFee.cents ?? 0,
    currency: ctx.business.currency,
    thumbnail_url: input.thumbnailUrl.trim().slice(0, 2000),
    spin_frames: (Array.isArray(input.spinFrames) ? input.spinFrames : [])
      .filter((url) => typeof url === "string" && /^https?:\/\//.test(url) && url.length <= 2000)
      .slice(0, MAX_SPIN_FRAMES),
    // Empty rows are dropped; the rest are trimmed to the column's limits.
    details: (Array.isArray(input.details) ? input.details : [])
      .map((row) => ({ label: String(row?.label ?? "").trim().slice(0, 40), value: String(row?.value ?? "").trim().slice(0, 80) }))
      .filter((row) => row.label && row.value)
      .slice(0, MAX_DETAILS),
    is_active: input.isActive,
  };

  if (input.id) {
    const { error } = await ctx.supabase.from("products").update(row).eq("id", input.id).eq("business_id", ctx.business.id);
    return error ? dbError("update product", error) : done();
  }

  const { count } = await ctx.supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("business_id", ctx.business.id);
  const { error } = await ctx.supabase
    .from("products")
    .insert({ ...row, business_id: ctx.business.id, position: count ?? 0 });
  return error ? dbError("insert product", error) : done();
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const { error } = await ctx.supabase.from("products").delete().eq("id", id).eq("business_id", ctx.business.id);
  return error ? dbError("delete product", error) : done();
}

export async function moveProduct(id: string, delta: -1 | 1): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const { data: rows, error: listError } = await ctx.supabase
    .from("products")
    .select("id")
    .eq("business_id", ctx.business.id)
    .order("position")
    .order("name");
  if (listError) return dbError("list products", listError);
  const { error } = await moveRow(ctx.supabase, "products", rows ?? [], id, delta);
  return error ? dbError("move product", error) : done();
}

export type CreateLookResult = { ok: true; jobId: string; lookUrl: string } | { ok: false; error: string };

/**
 * "Create look" (Hair Studio): turns the product's photo into a picture of a
 * person wearing it. Costs one look of AI credits; refunded if it fails.
 */
const lookFail = (error: string): CreateLookResult => ({ ok: false, error });

export async function createLook(productId: string): Promise<CreateLookResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  if (!usesAiCredits(ctx.business.templateId)) return lookFail("AI looks aren't part of your template.");
  if (!looksConfigured()) return lookFail("Creating looks isn't switched on yet. Please try again later.");

  const { data: product, error } = await ctx.supabase
    .from("products")
    .select("id, name, thumbnail_url")
    .eq("id", productId)
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  if (error) {
    console.error("[dashboard] read product for look", error);
    return lookFail("Something went wrong. Please try again.");
  }
  if (!product) return lookFail("That product no longer exists.");
  const sourceUrl = String(product.thumbnail_url ?? "");
  if (!canCreateLook({ thumbnailUrl: sourceUrl })) return lookFail("Upload a photo of the wig first, then save.");

  return runLookJob({ businessId: ctx.business.id, productId, productName: String(product.name), sourceUrl });
}

/** Uses a finished look as the product's photo. */
export async function approveLook(jobId: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const admin = createAdminClient();
  const { data: job } = await admin
    .from("look_jobs")
    .select("id, product_id, look_url, status")
    .eq("id", jobId)
    .eq("business_id", ctx.business.id)
    .eq("kind", "look")
    .maybeSingle();
  if (!job || job.status !== "ready" || !job.look_url) return fail("That look isn't ready any more.");

  const { error } = await ctx.supabase
    .from("products")
    .update({ thumbnail_url: job.look_url })
    .eq("id", job.product_id)
    .eq("business_id", ctx.business.id);
  if (error) return dbError("approve look", error);
  await admin
    .from("look_jobs")
    .update({ status: "approved", updated_at: new Date().toISOString() })
    .eq("id", jobId)
    .eq("business_id", ctx.business.id);
  return done();
}

/** Discards a finished look. The credit was spent on making it, so it isn't returned. */
export async function rejectLook(jobId: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const { error } = await createAdminClient()
    .from("look_jobs")
    .update({ status: "rejected", updated_at: new Date().toISOString() })
    .eq("id", jobId)
    .eq("business_id", ctx.business.id)
    .eq("kind", "look")
    .eq("status", "ready");
  return error ? dbError("reject look", error) : { ok: true };
}

export type StartSpinResult = { ok: true; jobId: string } | { ok: false; error: string };
const spinFail = (error: string): StartSpinResult => ({ ok: false, error });

/**
 * 360° spin (Hair Studio): starts an AI orbit video of the product's look.
 * Costs one spin of AI credits; refunded if it fails. The browser then calls
 * checkSpin until the video is ready and finishSpin with the frames.
 */
export async function createSpin(productId: string): Promise<StartSpinResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  if (!usesAiCredits(ctx.business.templateId)) return spinFail("AI looks aren't part of your template.");
  if (!looksConfigured()) return spinFail("360° spins aren't switched on yet. Please try again later.");

  const { data: product, error } = await ctx.supabase
    .from("products")
    .select("id, name, thumbnail_url")
    .eq("id", productId)
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  if (error) {
    console.error("[dashboard] read product for spin", error);
    return spinFail("Something went wrong. Please try again.");
  }
  if (!product) return spinFail("That product no longer exists.");
  const thumbnailUrl = String(product.thumbnail_url ?? "");
  if (!canCreateLook({ thumbnailUrl })) return spinFail("Add a look or a photo of a model wearing the wig first, then save.");

  return startSpinJob({ businessId: ctx.business.id, productId, productName: String(product.name), thumbnailUrl });
}

export async function checkSpin(jobId: string): Promise<SpinState> {
  const ctx = await ownerContext();
  if (!ctx.ok) return { state: "failed", error: ctx.error };
  return checkSpinJob(ctx.business.id, jobId);
}

export async function finishSpin(jobId: string, frameUrls: string[]): Promise<SpinState> {
  const ctx = await ownerContext();
  if (!ctx.ok) return { state: "failed", error: ctx.error };
  if (!Array.isArray(frameUrls) || !frameUrls.every((url) => typeof url === "string")) {
    return { state: "failed", error: "Those frames can't be used." };
  }
  return finishSpinJob(ctx.business.id, jobId, frameUrls);
}

/** Uses a finished spin as the product's 360° view. */
export async function approveSpin(jobId: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const admin = createAdminClient();
  const { data: job } = await admin
    .from("look_jobs")
    .select("id, product_id, frames, status")
    .eq("id", jobId)
    .eq("business_id", ctx.business.id)
    .eq("kind", "spin")
    .maybeSingle();
  if (!job || job.status !== "ready" || !job.frames?.length) return fail("That spin isn't ready any more.");

  const { error } = await ctx.supabase
    .from("products")
    .update({ spin_frames: job.frames })
    .eq("id", job.product_id)
    .eq("business_id", ctx.business.id);
  if (error) return dbError("approve spin", error);
  await admin
    .from("look_jobs")
    .update({ status: "approved", updated_at: new Date().toISOString() })
    .eq("id", jobId)
    .eq("business_id", ctx.business.id);
  return done();
}

/** Discards a finished spin. The credit was spent on making it, so it isn't returned. */
export async function rejectSpin(jobId: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const { error } = await createAdminClient()
    .from("look_jobs")
    .update({ status: "rejected", updated_at: new Date().toISOString() })
    .eq("id", jobId)
    .eq("business_id", ctx.business.id)
    .eq("kind", "spin")
    .eq("status", "ready");
  return error ? dbError("reject spin", error) : { ok: true };
}
