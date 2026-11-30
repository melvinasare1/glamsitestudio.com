"use server";

import { revalidatePath } from "next/cache";
import { dbError, fail, ownerContext, type ActionResult } from "@/lib/business";
import { getStripe, refundConnectPayment, stripeErrorMessage } from "@glamsite/shared/stripe";
import type { OrderStatus } from "@glamsite/shared/types";

/** Owners can only move an order forward to fulfilled, or cancel one that was never paid. Refunding a paid order is a separate action (refundOrder), since it moves real money. */
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["cancelled"],
  paid: ["fulfilled"],
  fulfilled: [],
  refunded: [],
  cancelled: [],
};

const done = (): ActionResult => {
  revalidatePath("/orders");
  return { ok: true };
};

export async function setOrderStatus(id: string, status: OrderStatus): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const { data: current, error: readError } = await ctx.supabase
    .from("orders")
    .select("status")
    .eq("id", id)
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  if (readError) return dbError("read order", readError);
  if (!current) return fail("That order no longer exists.");

  const from = current.status as OrderStatus;
  if (!ALLOWED_TRANSITIONS[from]?.includes(status)) {
    return fail(`Can't move an order from ${from} to ${status}.`);
  }

  const { error } = await ctx.supabase.from("orders").update({ status }).eq("id", id).eq("business_id", ctx.business.id);
  return error ? dbError("update order status", error) : done();
}

/** Refunds a paid order back to the client, pulling the money back out of the salon's connected account -- see refundConnectPayment. */
export async function refundOrder(id: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const { data: order, error: readError } = await ctx.supabase
    .from("orders")
    .select("status, total_cents, stripe_payment_intent_id")
    .eq("id", id)
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  if (readError) return dbError("read order", readError);
  if (!order) return fail("That order no longer exists.");
  if (order.status !== "paid" && order.status !== "fulfilled") return fail("Only a paid order can be refunded.");
  if (!order.stripe_payment_intent_id) return fail("This order has no payment to refund.");

  try {
    const stripe = getStripe();
    await refundConnectPayment(stripe, order.stripe_payment_intent_id as string, order.total_cents as number);
  } catch (error) {
    return fail(stripeErrorMessage(error, "Couldn't refund that order. Please try again."));
  }

  const { error } = await ctx.supabase.from("orders").update({ status: "refunded" }).eq("id", id).eq("business_id", ctx.business.id);
  return error ? dbError("update order status", error) : done();
}
