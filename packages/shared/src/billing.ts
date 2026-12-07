/**
 * Pure hosting-tier / email-quota gating rules. No Supabase dependency —
 * callers (app code, UI copy) read these instead of hardcoding numbers.
 */
import type { BillingInterval, BusinessBilling, EmailNotificationSettings, EmailType, HostingTier } from "./types";

export const EMAIL_QUOTA_BY_TIER: Record<HostingTier, number> = {
  basic: 100,
  popular: 500,
  premium: 1000,
};

/** Monthly hosting price per tier, in cents. Single source of truth for Checkout and marketing copy. */
export const HOSTING_TIER_PRICE_CENTS: Record<HostingTier, number> = {
  basic: 2200,
  popular: 4900,
  premium: 8900,
};

export const HOSTING_TIER_LABEL: Record<HostingTier, string> = {
  basic: "Starter",
  popular: "Studio",
  premium: "Signature",
};

export const HOSTING_TIERS: readonly HostingTier[] = ["basic", "popular", "premium"];

/** Glam Site booking add-on, in cents per month, on top of hosting. */
export const BOOKING_ADDON_PRICE_CENTS = 1000;

export const BILLING_INTERVALS: readonly BillingInterval[] = ["month", "year"];

/** Yearly billing charges this many months: two months free. */
export const MONTHS_CHARGED_PER_YEAR = 10;

/** Hosting price for one billing period of the given interval, in cents. */
export function hostingPriceCents(tier: HostingTier, interval: BillingInterval): number {
  const monthly = HOSTING_TIER_PRICE_CENTS[tier];
  return interval === "year" ? monthly * MONTHS_CHARGED_PER_YEAR : monthly;
}

/** Booking add-on price for one billing period. It must share the hosting subscription's interval. */
export function bookingAddonPriceCents(interval: BillingInterval): number {
  return interval === "year" ? BOOKING_ADDON_PRICE_CENTS * MONTHS_CHARGED_PER_YEAR : BOOKING_ADDON_PRICE_CENTS;
}

/** "/month" or "/year", for price labels. */
export function intervalSuffix(interval: BillingInterval): string {
  return interval === "year" ? "/year" : "/month";
}

/** Why an owner is cancelling. The first answer in the cancel flow. */
export const CANCEL_REASONS = [
  { id: "too_expensive", label: "It's too expensive" },
  { id: "not_enough_bookings", label: "I'm not getting enough bookings from it" },
  { id: "missing_feature", label: "It's missing something I need" },
  { id: "closing_business", label: "I'm closing or pausing my business" },
  { id: "switching", label: "I'm switching to another website or booking tool" },
  { id: "other", label: "Something else" },
] as const;

export type CancelReason = (typeof CANCEL_REASONS)[number]["id"];

export function isCancelReason(value: unknown): value is CancelReason {
  return CANCEL_REASONS.some((reason) => reason.id === value);
}

/**
 * The one-time offer made to a monthly owner before they cancel: this
 * percentage off their next monthly invoice. 50 = half price; 100 would be a
 * free month. Yearly owners have already paid for the year, so they get no
 * offer; cancelling just stops the renewal.
 */
export const RETENTION_OFFER_PERCENT_OFF: number = 50;

export function retentionOfferAvailable(billing: BusinessBilling): boolean {
  return billing.billingInterval === "month" && !billing.retentionOfferUsedAt && !billing.cancelAtPeriodEnd;
}

/**
 * Our cut of a salon's booking payment, via Stripe Connect's
 * application_fee_amount. Basis points (1% = 100) read from the environment
 * each call, so the rate can change without a redeploy.
 */
export function platformFeeCents(amountCents: number): number {
  const bps = Number(process.env.PLATFORM_FEE_BPS ?? "100");
  return Math.round((amountCents * bps) / 10000);
}

export function monthlyEmailQuota(tier: HostingTier): number {
  return EMAIL_QUOTA_BY_TIER[tier];
}

export function canCustomizeEmailToggles(tier: HostingTier): boolean {
  return tier !== "basic";
}

export function hasCampaignsAccess(tier: HostingTier): boolean {
  return tier === "premium";
}

/** Basic can't customize, so it always sends regardless of stored settings. */
export function isEmailTypeEnabled(
  tier: HostingTier,
  settings: EmailNotificationSettings,
  type: EmailType
): boolean {
  if (!canCustomizeEmailToggles(tier)) return true;
  switch (type) {
    case "clientBookingConfirmation":
      return settings.clientBookingConfirmationEnabled;
    case "ownerBookingConfirmation":
      return settings.ownerBookingConfirmationEnabled;
    case "clientCancellation":
      return settings.clientCancellationEnabled;
    case "ownerCancellation":
      return settings.ownerCancellationEnabled;
  }
}

/** Quota applies equally to all email types — no exemptions. */
export function canSendWithinQuota(usageCount: number, quota: number): boolean {
  return usageCount < quota;
}

/** Flat lifetime rate for the "Earn" business-to-business referral program. */
export const PLATFORM_REFERRAL_COMMISSION_RATE = 0.15;

/**
 * What a referred business pays us for hosting in a month, in cents --
 * the real source of truth for an Earn referral's commission, rather than a
 * manually-entered figure. Only counts while their subscription is actually
 * running; cancelled/past-due months earn nothing.
 */
export function referredBusinessMonthlySpendCents(billing: BusinessBilling): number {
  if (billing.subscriptionStatus !== "active" && billing.subscriptionStatus !== "trialing") return 0;
  const monthly = HOSTING_TIER_PRICE_CENTS[billing.hostingTier] + (billing.bookingAddon ? BOOKING_ADDON_PRICE_CENTS : 0);
  // Yearly: spread what they actually pay (ten months) across twelve.
  return billing.billingInterval === "year" ? Math.round((monthly * MONTHS_CHARGED_PER_YEAR) / 12) : monthly;
}

/** Commission on a given gross amount, in cents. */
export function platformReferralCommissionCents(grossCents: number): number {
  return Math.round(grossCents * PLATFORM_REFERRAL_COMMISSION_RATE);
}
