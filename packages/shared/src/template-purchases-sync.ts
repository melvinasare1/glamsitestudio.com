/**
 * Server-only: records a paid premium template purchase. Shared between the
 * Stripe webhook (apps/web) and the dashboard, which reads the Checkout
 * Session straight from Stripe on return rather than wait for the webhook
 * (same reasoning as billing-sync.ts). Idempotent: the session id is unique.
 */
import type Stripe from "stripe";
import { usesAiCredits } from "./credits";
import { ensureWelcomeCredit } from "./credits-sync";
import { TEMPLATE_CHECKOUT_KIND, templatePurchaseProblem } from "./template-purchases";
import { createAdminClient } from "./supabase/admin";
import { getTemplate, isPaidTemplate } from "./templates";

/** True for a Checkout Session started by a "Buy template" button. */
export function isTemplateCheckout(session: Stripe.Checkout.Session): boolean {
  return session.metadata?.kind === TEMPLATE_CHECKOUT_KIND;
}

/**
 * Records the purchase and, for templates that use AI looks, grants the
 * included AI credit (once per business). Returns the business and template
 * on success, or null when the session doesn't count (yet).
 */
export async function recordTemplatePurchase(
  session: Stripe.Checkout.Session,
): Promise<{ businessId: string; templateId: string } | null> {
  const businessId = session.metadata?.templateBusinessId;
  const templateId = session.metadata?.templateId;
  const problem = templatePurchaseProblem({
    kind: session.metadata?.kind,
    businessId,
    templateId,
    paymentStatus: session.payment_status,
    amountTotal: session.amount_total,
    currency: session.currency,
  }, templateId && isPaidTemplate(templateId) ? getTemplate(templateId).priceCents : 0);
  if (problem) {
    if (problem !== "not paid yet") console.error("[templates] purchase not recorded", session.id, problem);
    return null;
  }

  const { error } = await createAdminClient().from("template_purchases").insert({
    business_id: businessId,
    template_id: templateId,
    amount_cents: session.amount_total,
    currency: session.currency,
    stripe_checkout_session_id: session.id,
  });
  // 23505: already recorded (webhook and dashboard both ran).
  if (error && error.code !== "23505") {
    console.error("[templates] purchase insert failed", session.id, error);
    throw new Error("Couldn't record the template purchase");
  }
  if (usesAiCredits(templateId!)) await ensureWelcomeCredit(businessId!);
  return { businessId: businessId!, templateId: templateId! };
}
