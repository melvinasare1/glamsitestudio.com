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

/** Done-for-you setup (we build the site), one-off, in cents. */
export const DONE_FOR_YOU_PRICE_CENTS = 9900;
/** Launch offer price for done-for-you setup, until DONE_FOR_YOU_OFFER_ENDS_AT. */
export const DONE_FOR_YOU_OFFER_CENTS = 4900;
/** End of December 31, 2026 in US Pacific time, so the offer lasts the whole day everywhere in the US. */
export const DONE_FOR_YOU_OFFER_ENDS_AT = "2027-01-01T08:00:00Z";
export const DONE_FOR_YOU_OFFER_ENDS_LABEL = "December 31";

export function doneForYouOfferActive(now: Date = new Date()): boolean {
  return now.getTime() < new Date(DONE_FOR_YOU_OFFER_ENDS_AT).getTime();
}

/** What done-for-you setup costs right now: the offer price until it ends, then the full price. */
export function doneForYouPriceCents(now: Date = new Date()): number {
  return doneForYouOfferActive(now) ? DONE_FOR_YOU_OFFER_CENTS : DONE_FOR_YOU_PRICE_CENTS;
}

export const HOSTING_TIERS: readonly HostingTier[] = ["basic", "popular", "premium"];

/**
 * Glam Site booking (online booking, appointments, clients, deposits and
 * payments through Stripe Connect, discount codes, referrals) is included in
 * every hosting plan. It used to be a paid add-on; see
 * canUseGlamSiteBooking below and docs/follow-ups.md.
 */
export const BOOKING_INCLUDED_IN_EVERY_PLAN = true;

/**
 * Whether a business on this plan may turn on Glam Site booking. The one
 * place the booking entitlement is decided: the dashboard's saveBooking and
 * Booking page both read it. Every tier, launched or not, with or without
 * the legacy add-on. The 1% platform fee (platformFeeCents) still applies
 * to booking payments taken online.
 */
export function canUseGlamSiteBooking(_tier: HostingTier): boolean {
  return BOOKING_INCLUDED_IN_EVERY_PLAN;
}

/**
 * Linking an external booking app (Fresha, Booksy, ...) is free on every
 * plan too.
 */
export function canUseExternalBookingLink(_tier: HostingTier): boolean {
  return true;
}

/**
 * LEGACY. The old $10/month booking add-on, in cents. No longer sold: only
 * used to price an existing add-on subscription item (if any owner still has
 * one, stripe_booking_addon_item_id) when they switch billing interval, and
 * to count what they actually pay. Owners can remove that item from the
 * Billing page.
 */
export const BOOKING_ADDON_PRICE_CENTS = 1000;

export const BILLING_INTERVALS: readonly BillingInterval[] = ["month", "year"];

/** Yearly billing charges this many months: two months free. */
export const MONTHS_CHARGED_PER_YEAR = 10;

/**
 * Every new site launches on the same offer, whichever plan and billing
 * interval the owner picked: $1 today for the first month, then the plan's
 * normal price (monthly or yearly) from a month later. There is no way to
 * skip it and start the full subscription straight away.
 */
export const FIRST_MONTH_PRICE_CENTS = 100;

/**
 * When the $1 first month ends and the plan's own billing starts: the same
 * day next month (clamped to the month's last day, so Jan 31 gives Feb 28),
 * as a Unix timestamp for Stripe's trial_end.
 */
export function firstMonthEndsAt(now: Date = new Date()): number {
  const end = new Date(now.getTime());
  const day = end.getUTCDate();
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + 1);
  const lastDay = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate();
  end.setUTCDate(Math.min(day, lastDay));
  return Math.floor(end.getTime() / 1000);
}

/** Hosting price for one billing period of the given interval, in cents. */
export function hostingPriceCents(tier: HostingTier, interval: BillingInterval): number {
  const monthly = HOSTING_TIER_PRICE_CENTS[tier];
  return interval === "year" ? monthly * MONTHS_CHARGED_PER_YEAR : monthly;
}

/** LEGACY add-on price for one billing period. It must share the hosting subscription's interval. */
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

/**
 * The payment_intent_data for a salon payment's Checkout session (booking
 * deposits in apps/web/src/lib/booking.ts, shop orders in
 * apps/web/src/lib/shop.ts). The session itself is created on the salon's
 * connected account (a direct charge, onSalonAccount in ./stripe), so the
 * only Connect part here is our 1% (platformFeeCents) as the application
 * fee. Kept in one place so the fee can't silently drop out of either flow.
 */
export function salonPaymentIntentData(amountCents: number): { application_fee_amount: number } {
  return { application_fee_amount: platformFeeCents(amountCents) };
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
 * True when an owner is still paying for the old booking add-on as a
 * separate Stripe subscription item. Booking is included in their plan now,
 * so the dashboard offers to remove that charge.
 */
export function hasLegacyBookingAddonCharge(billing: Pick<BusinessBilling, "stripeBookingAddonItemId">): boolean {
  return Boolean(billing.stripeBookingAddonItemId);
}

/**
 * What a referred business pays us for hosting in a month, in cents --
 * the real source of truth for an Earn referral's commission, rather than a
 * manually-entered figure. Only counts while their subscription is actually
 * running; cancelled/past-due months earn nothing.
 */
export function referredBusinessMonthlySpendCents(billing: BusinessBilling): number {
  if (billing.subscriptionStatus !== "active" && billing.subscriptionStatus !== "trialing") return 0;
  // Only a still-attached legacy add-on item is real money; the booking_addon
  // flag alone (e.g. grandfathered in 20261106000000) was never billed.
  const monthly =
    HOSTING_TIER_PRICE_CENTS[billing.hostingTier] + (hasLegacyBookingAddonCharge(billing) ? BOOKING_ADDON_PRICE_CENTS : 0);
  // Yearly: spread what they actually pay (ten months) across twelve.
  return billing.billingInterval === "year" ? Math.round((monthly * MONTHS_CHARGED_PER_YEAR) / 12) : monthly;
}

/** Commission on a given gross amount, in cents. */
export function platformReferralCommissionCents(grossCents: number): number {
  return Math.round(grossCents * PLATFORM_REFERRAL_COMMISSION_RATE);
}
