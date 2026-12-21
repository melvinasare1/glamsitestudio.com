/**
 * AI look credits (Hair Studio): owners spend these to turn a wig photo into
 * AI pictures of a person wearing it. Amounts are USD cents of our own money,
 * whatever currency the salon sells in. The ledger lives in
 * public.ai_credit_entries (supabase/migrations/20261219100000_ai_credits.sql);
 * docs/hair-studio-looks.md explains the flow.
 */

/** Included once with a Hair Studio purchase. */
export const AI_CREDIT_WELCOME_CENTS = 500;
/** Smallest top-up an owner can buy. */
export const AI_CREDIT_MIN_TOP_UP_CENTS = 500;
/** Largest single top-up, to keep a mistyped amount from becoming a big charge. */
export const AI_CREDIT_MAX_TOP_UP_CENTS = 10000;
/** The top-ups the billing page offers. */
export const AI_CREDIT_TOP_UP_OPTIONS = [500, 1000, 2000] as const;
/** What one look (an AI portrait of a model wearing the wig) costs the owner. */
export const LOOK_PRICE_CENTS = 50;
/**
 * What one 360° spin of a look costs the owner: an AI orbit video plus 36
 * background removals. Priced above our cost for the default video model
 * (docs/hair-studio-looks.md has the sums).
 */
export const SPIN_PRICE_CENTS = 150;

/** Templates whose owners get AI look credits. */
export const AI_CREDIT_TEMPLATES = new Set(["hair-studio"]);

export type AiCreditKind = "welcome" | "top_up" | "look_charge" | "look_refund";

/** Checkout Session metadata for a credits top-up (read by the Stripe webhook). */
export const AI_CREDITS_CHECKOUT_KIND = "ai_credits";

export function usesAiCredits(templateId: string): boolean {
  return AI_CREDIT_TEMPLATES.has(templateId);
}

export function creditBalanceCents(entries: ReadonlyArray<{ amountCents: number }>): number {
  return entries.reduce((sum, entry) => sum + entry.amountCents, 0);
}

/** How many looks a balance pays for. */
export function looksAffordable(balanceCents: number): number {
  return Math.max(0, Math.floor(balanceCents / LOOK_PRICE_CENTS));
}

/** A top-up amount an owner may buy: whole dollars between the minimum and the maximum. */
export function isValidTopUpCents(cents: number): boolean {
  return (
    Number.isInteger(cents) &&
    cents % 100 === 0 &&
    cents >= AI_CREDIT_MIN_TOP_UP_CENTS &&
    cents <= AI_CREDIT_MAX_TOP_UP_CENTS
  );
}

export type CreditHistoryEntry = {
  kind: AiCreditKind;
  amountCents: number;
  /** For look charges and refunds: what was made, and for which product. */
  job?: { kind: "look" | "spin"; productName: string } | null;
};

/** One line describing a ledger entry, for the owner's credit history. */
export function creditEntryLabel(entry: CreditHistoryEntry): string {
  const what = entry.job
    ? `${entry.job.kind === "spin" ? "360° spin" : "Look"}${entry.job.productName ? ` for ${entry.job.productName}` : ""}`
    : "AI look";
  switch (entry.kind) {
    case "welcome":
      return "Included with your template";
    case "top_up":
      return "Credits bought";
    case "look_charge":
      return what;
    case "look_refund":
      return `Refund: ${what.charAt(0).toLowerCase()}${what.slice(1)} didn't work`;
  }
}
