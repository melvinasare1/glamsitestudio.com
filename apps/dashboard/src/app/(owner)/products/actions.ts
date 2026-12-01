"use server";

import { revalidatePath } from "next/cache";
import { dbError, fail, ownerContext, type ActionResult } from "@/lib/business";
import { moveRow, parsePrice } from "@/lib/order";
import type { ProductDetail } from "@glamsite/shared/types";

export type ProductInput = {
  id?: string;
  name: string;
  description: string;
  category: string;
  price: string;
  thumbnailUrl: string;
  modelUrl: string;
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

  const row = {
    name,
    description: input.description.trim().slice(0, 600),
    category: input.category.trim().slice(0, 80),
    price_cents: price.cents,
    currency: ctx.business.currency,
    thumbnail_url: input.thumbnailUrl.trim().slice(0, 2000),
    model_url: input.modelUrl.trim().slice(0, 2000) || null,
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
