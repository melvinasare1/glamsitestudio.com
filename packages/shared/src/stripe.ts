/**
 * Server-only Stripe client. Never import this from a "use client" file —
 * it reads STRIPE_SECRET_KEY, which must stay server-side.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import Stripe from "stripe";

let client: Stripe | null = null;

export function getStripe(): Stripe {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Stripe is not configured. Set STRIPE_SECRET_KEY.");
  client = new Stripe(key);
  return client;
}

/**
 * Turns a caught Stripe/config error into a message safe to show an owner.
 * Stripe's own error messages (e.g. "Connect isn't enabled for this account")
 * never contain the API key or other secrets, so these are safe to surface
 * as-is instead of hiding behind a generic "try again" string that makes
 * every failure look identical. Falls back to `fallback` for anything else
 * (e.g. a Supabase/network error, which could contain unrelated detail).
 */
export function stripeErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Stripe.errors.StripeError) return error.message;
  if (error instanceof Error && error.message === "Stripe is not configured. Set STRIPE_SECRET_KEY.") {
    return error.message;
  }
  return fallback;
}

export function stripeObjectId(value: string | { id: string } | null | undefined): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

/**
 * Salon payments (booking deposits, shop orders) are direct charges: the
 * Checkout session, its payment and any refund live on the salon's own
 * connected account, so the salon is the merchant of record and Stripe (not
 * us) carries losses — matching how their accounts are configured
 * (fees_collector and losses_collector "stripe", set at creation in
 * apps/dashboard/src/app/(owner)/billing/actions.ts). Every Stripe call
 * about one of those payments passes these options.
 */
export function onSalonAccount(connectAccountId: string): Stripe.RequestOptions {
  return { stripeAccount: connectAccountId };
}

/**
 * The salon's connected account id, read from business_billing. Takes any
 * Supabase client that can read the row: the admin client, or an owner's
 * own session (owners have a select policy on business_billing).
 */
export async function salonConnectAccountId(client: SupabaseClient, businessId: string): Promise<string | null> {
  const { data, error } = await client
    .from("business_billing")
    .select("stripe_connect_account_id")
    .eq("business_id", businessId)
    .maybeSingle();
  if (error) throw new Error(`Couldn't read the salon's Stripe account: ${error.message}`);
  return (data?.stripe_connect_account_id as string | null) ?? null;
}

/**
 * Refund a booking deposit or shop payment taken on the salon's connected
 * account. The refund comes out of the salon's balance (it was their sale);
 * `refund_application_fee` gives back our 1% of whatever's refunded, which
 * defaults to false on Stripe's API, so leaving it out would keep our fee
 * on money the client got back.
 */
export async function refundSalonPayment(
  client: SupabaseClient,
  businessId: string,
  paymentIntentId: string,
  amountCents: number
): Promise<Stripe.Refund> {
  const connectAccountId = await salonConnectAccountId(client, businessId);
  if (!connectAccountId) throw new Error("This salon has no connected Stripe account to refund from.");
  return getStripe().refunds.create(
    { payment_intent: paymentIntentId, amount: amountCents, refund_application_fee: true },
    onSalonAccount(connectAccountId)
  );
}

const HOSTING_PRODUCT_ID = "glamsite-hosting";

/**
 * A single persistent Stripe Product for hosting, shared across tiers (the
 * price varies, not the product) — needed because subscription item updates
 * require an existing product id, unlike Checkout's inline product_data.
 */
export async function getOrCreateHostingProduct(stripe: Stripe): Promise<Stripe.Product> {
  try {
    return await stripe.products.retrieve(HOSTING_PRODUCT_ID);
  } catch {
    return await stripe.products.create({ id: HOSTING_PRODUCT_ID, name: "Glam Site Studios hosting" });
  }
}

const BOOKING_ADDON_PRODUCT_ID = "glamsite-booking-addon";

/**
 * LEGACY: the booking add-on is no longer sold (booking is included in every
 * plan). Still used to re-price an existing add-on item when its owner
 * switches billing interval.
 *
 * A single persistent Stripe Product for the booking add-on, same reason as
 * getOrCreateHostingProduct: subscription item create/update needs a real
 * product id, not Checkout's inline product_data.
 */
export async function getOrCreateBookingAddonProduct(stripe: Stripe): Promise<Stripe.Product> {
  try {
    return await stripe.products.retrieve(BOOKING_ADDON_PRODUCT_ID);
  } catch {
    return await stripe.products.create({ id: BOOKING_ADDON_PRODUCT_ID, name: "Glam Site Studios booking add-on" });
  }
}

export const FIRST_MONTHS_AT_DOLLAR = 1;

/**
 * The "$1 for the first month" coupon depends on the hosting tier's
 * price, so there's one coupon per tier, created on first use with a
 * deterministic id instead of requiring anyone to set them up by hand in
 * the Stripe dashboard.
 */
export async function getOrCreateFirstMonthCoupon(stripe: Stripe, hostingPriceCents: number): Promise<Stripe.Coupon> {
  const id = `first-${FIRST_MONTHS_AT_DOLLAR}-months-${hostingPriceCents}`;
  try {
    return await stripe.coupons.retrieve(id);
  } catch {
    return await stripe.coupons.create({
      id,
      amount_off: hostingPriceCents - 100,
      currency: "usd",
      duration: "repeating",
      duration_in_months: FIRST_MONTHS_AT_DOLLAR,
      name: FIRST_MONTHS_AT_DOLLAR === 1 ? "First month, $1" : `First ${FIRST_MONTHS_AT_DOLLAR} months, $1`,
    });
  }
}

/**
 * The cancel flow's one-time "stay" offer: a percentage off the next invoice
 * only. Deterministic id per percentage, created on first use, same as
 * getOrCreateFirstMonthCoupon.
 */
export async function getOrCreateRetentionCoupon(stripe: Stripe, percentOff: number): Promise<Stripe.Coupon> {
  const id = `retention-${percentOff}-off-once`;
  try {
    return await stripe.coupons.retrieve(id);
  } catch {
    return await stripe.coupons.create({
      id,
      percent_off: percentOff,
      duration: "once",
      name: percentOff === 100 ? "A free month on us" : `${percentOff}% off your next month`,
    });
  }
}
