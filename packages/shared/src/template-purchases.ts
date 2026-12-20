/**
 * Premium templates (Hair Studio first): pure rules shared by the dashboard,
 * the Stripe webhook and tests. A business buys a premium template once with
 * Stripe Checkout on the Glam Site Studios account; the purchase is recorded
 * in public.template_purchases (20261220100000_template_purchases).
 */

/** Checkout Session metadata `kind` for a template purchase. */
export const TEMPLATE_CHECKOUT_KIND = "template_purchase";

/**
 * Whether a business may switch to a template: free ones always, premium
 * ones (priceCents > 0, from ./templates) once bought. A site already on a
 * template keeps it either way.
 */
export function canUseTemplate(input: {
  templateId: string;
  priceCents: number;
  currentTemplateId: string;
  ownedTemplateIds: readonly string[];
}): boolean {
  if (input.templateId === input.currentTemplateId) return true;
  if (input.priceCents <= 0) return true;
  return input.ownedTemplateIds.includes(input.templateId);
}

export type TemplateSessionFacts = {
  kind: string | undefined;
  businessId: string | undefined;
  templateId: string | undefined;
  paymentStatus: string;
  amountTotal: number | null;
  currency: string | null;
};

/**
 * Why a Checkout Session can't count as a template purchase, or null when it
 * can: it must be ours, paid, for a premium template, at that template's
 * price (`priceCents`, from ./templates; 0 if free or unknown) in USD.
 */
export function templatePurchaseProblem(session: TemplateSessionFacts, priceCents: number): string | null {
  if (session.kind !== TEMPLATE_CHECKOUT_KIND) return "not a template purchase";
  if (!session.businessId || !session.templateId) return "missing business or template";
  if (priceCents <= 0) return "not a premium template";
  if (session.paymentStatus !== "paid") return "not paid yet";
  if (session.amountTotal !== priceCents || session.currency !== "usd") return "amount doesn't match the price";
  return null;
}
