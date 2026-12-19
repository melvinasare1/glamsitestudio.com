/**
 * Server-only writes to the AI look credit ledger. Shared between the Stripe
 * webhook (apps/web) and the dashboard's billing page (apps/dashboard), which
 * reads the Checkout Session straight from Stripe right after the redirect
 * rather than wait for the webhook (same reasoning as billing-sync.ts).
 * Every function here is idempotent.
 */
import type Stripe from "stripe";
import { AI_CREDIT_WELCOME_CENTS, AI_CREDITS_CHECKOUT_KIND, isValidTopUpCents } from "./credits";
import { createAdminClient } from "./supabase/admin";

/** Gives a business its one-off welcome credit, if it hasn't had it yet. */
export async function ensureWelcomeCredit(businessId: string): Promise<void> {
  const { error } = await createAdminClient().rpc("grant_ai_welcome_credit", {
    p_business_id: businessId,
    p_amount_cents: AI_CREDIT_WELCOME_CENTS,
  });
  if (error) console.error("[credits] welcome credit failed", businessId, error);
}

/** True for a Checkout Session started by the "Buy credits" button. */
export function isCreditsCheckout(session: Stripe.Checkout.Session): boolean {
  return session.metadata?.kind === AI_CREDITS_CHECKOUT_KIND;
}

/**
 * Adds a paid top-up to the ledger. The Checkout Session id is unique in the
 * ledger, so the webhook and the billing page can both call this.
 */
export async function addCreditsFromSession(session: Stripe.Checkout.Session): Promise<void> {
  if (!isCreditsCheckout(session)) return;
  const businessId = session.metadata?.creditBusinessId;
  const amountCents = Number(session.metadata?.amountCents);
  if (!businessId || !isValidTopUpCents(amountCents)) {
    console.error("[credits] top-up session has bad metadata", session.id);
    return;
  }
  if (session.payment_status !== "paid") return; // e.g. a delayed payment method still clearing
  if (session.amount_total !== amountCents || session.currency !== "usd") {
    console.error("[credits] top-up amount doesn't match what was paid", session.id, session.amount_total, session.currency);
    return;
  }

  const { error } = await createAdminClient().from("ai_credit_entries").insert({
    business_id: businessId,
    kind: "top_up",
    amount_cents: amountCents,
    stripe_checkout_session_id: session.id,
  });
  // 23505: this session was already counted (webhook and page both ran).
  if (error && error.code !== "23505") {
    console.error("[credits] top-up insert failed", session.id, error);
    throw new Error("Couldn't record the credit top-up");
  }
}
