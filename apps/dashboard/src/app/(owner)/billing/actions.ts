"use server";

import { revalidatePath } from "next/cache";
import {
  BILLING_INTERVALS,
  bookingAddonPriceCents,
  CANCEL_REASONS,
  canCustomizeEmailToggles,
  FIRST_MONTH_PRICE_CENTS,
  firstMonthEndsAt,
  hasLegacyBookingAddonCharge,
  HOSTING_TIER_LABEL,
  HOSTING_TIERS,
  hostingPriceCents,
  isCancelReason,
  RETENTION_OFFER_PERCENT_OFF,
  retentionOfferAvailable,
  type CancelReason,
} from "@glamsite/shared/billing";
import { confirmLaunchFromSession } from "@glamsite/shared/billing-sync";
import {
  AI_CREDIT_MIN_TOP_UP_CENTS,
  AI_CREDITS_CHECKOUT_KIND,
  isValidTopUpCents,
  looksAffordable,
  usesAiCredits,
} from "@glamsite/shared/credits";
import { addCreditsFromSession } from "@glamsite/shared/credits-sync";
import { cancellationFeedbackStaffEmail, sendEmail } from "@glamsite/shared/email";
import { formatMoney } from "@glamsite/shared/format";
import { billingFromRow } from "@glamsite/shared/mappers";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { getDashboardUrl } from "@glamsite/shared/supabase/env";
import {
  getOrCreateBookingAddonProduct,
  getOrCreateHostingProduct,
  getOrCreateRetentionCoupon,
  getStripe,
  stripeErrorMessage,
} from "@glamsite/shared/stripe";
import type { BillingInterval, Business, BusinessBilling, EmailNotificationSettings, HostingTier } from "@glamsite/shared/types";
import { dbError, fail, ownerContext, type ActionResult, type ServerClient } from "@/lib/business";

const done = (): ActionResult => {
  revalidatePath("/billing");
  return { ok: true };
};

export type EmailNotificationSettingsInput = Omit<EmailNotificationSettings, "businessId">;

export async function saveEmailNotificationSettings(input: EmailNotificationSettingsInput): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const { data: billingRow } = await ctx.supabase
    .from("business_billing")
    .select("*")
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  const hostingTier = billingRow ? billingFromRow(billingRow).hostingTier : "basic";
  if (!canCustomizeEmailToggles(hostingTier)) {
    return fail("Upgrade your hosting plan to choose which emails are sent.");
  }

  const { error } = await ctx.supabase.from("email_notification_settings").upsert(
    {
      business_id: ctx.business.id,
      client_booking_confirmation_enabled: input.clientBookingConfirmationEnabled,
      owner_booking_confirmation_enabled: input.ownerBookingConfirmationEnabled,
      client_cancellation_enabled: input.clientCancellationEnabled,
      owner_cancellation_enabled: input.ownerCancellationEnabled,
    },
    { onConflict: "business_id" }
  );
  if (error) return dbError("save email notification settings", error);
  return done();
}

export type PortalResult = { ok: true; url: string } | { ok: false; error: string };

/**
 * The only thing gated on payment: launching the site (making it public).
 * Everything else in the dashboard is open from sign-up. Every first launch
 * is $1 for the first month, whatever plan and interval the owner picked:
 * Checkout charges a one-off $1 today and starts the subscription with its
 * first real bill (monthly or yearly price) a month later. There is no
 * option to skip the $1 month and pay the full price up front. An owner who
 * has paid before (relaunching after cancelling) doesn't get the $1 month
 * again and is billed the plan price straight away.
 */
export async function startLaunchCheckout(): Promise<PortalResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const { data: billingRow } = await ctx.supabase
    .from("business_billing")
    .select("subscription_status, hosting_tier, billing_interval, stripe_customer_id")
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  if (billingRow?.subscription_status === "active" || billingRow?.subscription_status === "trialing") {
    return { ok: false, error: "You're already live." };
  }
  if (!ctx.business.email) return { ok: false, error: "Add a contact email in Business details first." };

  const tier: HostingTier = HOSTING_TIERS.includes(billingRow?.hosting_tier as HostingTier)
    ? (billingRow!.hosting_tier as HostingTier)
    : "basic";
  const interval: BillingInterval = billingRow?.billing_interval === "year" ? "year" : "month";
  const priceCents = hostingPriceCents(tier, interval);
  const previousCustomerId = (billingRow?.stripe_customer_id as string | null) ?? null;

  try {
    const stripe = getStripe();
    const firstMonthOffer = !previousCustomerId;
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      ...(previousCustomerId ? { customer: previousCustomerId } : { customer_email: ctx.business.email }),
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Glam Site Studios hosting: ${HOSTING_TIER_LABEL[tier]}${interval === "year" ? " (yearly)" : ""}`,
            },
            unit_amount: priceCents,
            recurring: { interval },
          },
          quantity: 1,
        },
        // The $1 first month: a one-off charge on the first invoice, while
        // the plan itself waits a month (trial_end below) before its first bill.
        ...(firstMonthOffer
          ? [
              {
                price_data: {
                  currency: "usd",
                  product_data: { name: "First month of hosting" },
                  unit_amount: FIRST_MONTH_PRICE_CENTS,
                },
                quantity: 1,
              },
            ]
          : []),
      ],
      // session_id lets the Overview page confirm the subscription itself
      // on first load (confirmLaunchIfNeeded below) instead of only
      // trusting the webhook's timing — confirmLaunchFromSession is
      // idempotent, so both running is fine.
      success_url: `${getDashboardUrl()}/?launched=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${getDashboardUrl()}/billing?checkout=cancelled`,
      metadata: { businessId: ctx.business.id },
      subscription_data: {
        metadata: { businessId: ctx.business.id },
        ...(firstMonthOffer ? { trial_end: firstMonthEndsAt() } : {}),
      },
    });
    if (!session.url) return { ok: false, error: "Couldn't start checkout. Try again." };
    return { ok: true, url: session.url };
  } catch (error) {
    console.error("[billing] launch checkout failed", error);
    return { ok: false, error: "Couldn't start checkout. Try again." };
  }
}

/**
 * Called from the Overview page right after the $1 launch redirect
 * (?session_id=...), the same reasoning as refreshConnectStatus below: the
 * checkout.session.completed webhook is the source of truth but can land
 * after this page's first render, so we also check Stripe directly here.
 * No-ops once already launched.
 */
export async function confirmLaunchIfNeeded(sessionId: string): Promise<void> {
  const ctx = await ownerContext();
  if (!ctx.ok) return;

  const { data: billingRow } = await ctx.supabase
    .from("business_billing")
    .select("subscription_status")
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  if (billingRow?.subscription_status === "active" || billingRow?.subscription_status === "trialing") return;

  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.metadata?.businessId !== ctx.business.id) return; // not this business's session
    if (session.status !== "complete") return; // still processing (e.g. a delayed payment method)
    await confirmLaunchFromSession(session);
  } catch (error) {
    console.error("[dashboard] confirm launch from session failed", error);
  }
}

/**
 * Owner-initiated plan change. Before launch this just updates the tier
 * that startLaunchCheckout will use; once live, it updates the real Stripe
 * subscription's price (prorated) so the next invoice reflects it. Owners
 * only have `select` on business_billing (see startConnectOnboarding), so
 * the write goes through the admin client.
 */
export async function changeHostingTier(tier: HostingTier): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  if (!HOSTING_TIERS.includes(tier)) return fail("Choose a valid plan.");

  const { data: billingRow } = await ctx.supabase
    .from("business_billing")
    .select("*")
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  if (!billingRow) return fail("Nothing to change yet.");
  const billing = billingFromRow(billingRow);
  if (billing.hostingTier === tier) return fail("You're already on this plan.");

  const launched = billing.subscriptionStatus === "active" || billing.subscriptionStatus === "trialing";
  if (launched) {
    if (!billing.stripeSubscriptionId) return dbError("change hosting tier", null);
    try {
      const stripe = getStripe();
      const [subscription, product] = await Promise.all([
        stripe.subscriptions.retrieve(billing.stripeSubscriptionId),
        getOrCreateHostingProduct(stripe),
      ]);
      const item = subscription.items.data[0];
      if (!item) return fail("Couldn't change your plan. Try again.");
      await stripe.subscriptions.update(billing.stripeSubscriptionId, {
        items: [
          {
            id: item.id,
            price_data: {
              currency: "usd",
              product: product.id,
              unit_amount: hostingPriceCents(tier, billing.billingInterval),
              recurring: { interval: billing.billingInterval },
            },
          },
        ],
        proration_behavior: "create_prorations",
      });
    } catch (error) {
      console.error("[billing] change hosting tier failed", error);
      return fail("Couldn't change your plan. Try again.");
    }
  }

  const admin = createAdminClient();
  const { error } = await admin.from("business_billing").update({ hosting_tier: tier }).eq("business_id", ctx.business.id);
  if (error) return dbError("change hosting tier", error);

  revalidatePath("/billing");
  return { ok: true };
}

/**
 * Booking used to be a paid add-on: a second item on the hosting
 * subscription (stripe_booking_addon_item_id). It's now included in every
 * plan and can't be bought any more. An owner who still has that item can
 * remove it here; Stripe credits the unused part of the period on their next
 * invoice. Owner-initiated on purpose: we never change a live subscription
 * without them asking (docs/follow-ups.md). Booking itself stays on either
 * way -- it isn't gated on this any more.
 */
export async function removeLegacyBookingAddon(): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const billing = await loadBilling(ctx.supabase, ctx.business.id);
  if (!billing || !hasLegacyBookingAddonCharge(billing)) return done();

  try {
    await getStripe().subscriptionItems.del(billing.stripeBookingAddonItemId!, {
      proration_behavior: "create_prorations",
    });
  } catch (error) {
    // Already gone on Stripe (e.g. removed in the billing portal): just tidy our record.
    if (!isMissingResource(error)) {
      console.error("[billing] remove legacy booking add-on failed", error);
      return { ok: false, error: stripeErrorMessage(error, "Couldn't remove the old booking charge. Try again.") };
    }
  }

  const { error } = await createAdminClient()
    .from("business_billing")
    .update({ booking_addon: false, stripe_booking_addon_item_id: null })
    .eq("business_id", ctx.business.id);
  if (error) return dbError("remove legacy booking add-on", error);

  revalidatePath("/billing");
  return { ok: true };
}

function isMissingResource(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === "resource_missing";
}

export async function createBillingPortalSession(): Promise<PortalResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const { data: billingRow } = await ctx.supabase
    .from("business_billing")
    .select("stripe_customer_id")
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  const customerId = billingRow?.stripe_customer_id;
  if (!customerId) return { ok: false, error: "No billing account yet. This appears once your plan is active." };

  try {
    const session = await getStripe().billingPortal.sessions.create({
      customer: customerId,
      return_url: `${getDashboardUrl()}/billing`,
    });
    return { ok: true, url: session.url };
  } catch (error) {
    console.error("[billing] portal session failed", error);
    return { ok: false, error: "Couldn't open billing. Try again." };
  }
}

/**
 * Stripe Connect Express onboarding for a salon's own booking payments
 * (rule 9: their money, never ours). Owners only have a `select` RLS policy
 * on `business_billing`, so saving the account id needs the admin client.
 */
export async function startConnectOnboarding(): Promise<PortalResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const { data: billingRow } = await ctx.supabase
    .from("business_billing")
    .select("stripe_connect_account_id")
    .eq("business_id", ctx.business.id)
    .maybeSingle();

  const admin = createAdminClient();
  let accountId = billingRow?.stripe_connect_account_id as string | null | undefined;

  try {
    const stripe = getStripe();
    if (!accountId) {
      // Salon payments are direct charges (onSalonAccount in
      // @glamsite/shared/stripe): the salon is the merchant of record, so the
      // account only needs the Merchant configuration. Stripe sets the
      // salon's processing fees and covers losses on the account; both
      // responsibilities are fixed at creation and can't be changed later.
      // See https://docs.stripe.com/connect/integration-recommendations
      const account = await stripe.v2.core.accounts.create({
        contact_email: ctx.business.email || undefined,
        display_name: ctx.business.name,
        dashboard: "express",
        identity: { country: ctx.business.address.country.toLowerCase() },
        configuration: {
          merchant: {
            capabilities: { card_payments: { requested: true } },
          },
        },
        defaults: {
          responsibilities: { fees_collector: "stripe", losses_collector: "stripe" },
        },
      });
      accountId = account.id;
      const { error } = await admin
        .from("business_billing")
        .update({ stripe_connect_account_id: accountId })
        .eq("business_id", ctx.business.id);
      if (error) {
        console.error("[dashboard] save Stripe Connect account", error);
        return { ok: false, error: "Something went wrong saving that. Please try again." };
      }
    }

    const returnUrl = `${getDashboardUrl()}/billing`;
    const accountLink = await stripe.v2.core.accountLinks.create({
      account: accountId,
      use_case: {
        type: "account_onboarding",
        account_onboarding: { refresh_url: returnUrl, return_url: returnUrl },
      },
    });
    return { ok: true, url: accountLink.url };
  } catch (error) {
    console.error("[billing] Connect onboarding failed", error);
    return { ok: false, error: stripeErrorMessage(error, "Couldn't start Stripe onboarding. Try again.") };
  }
}

/**
 * Re-checks a pending Connect account directly with Stripe, rather than
 * relying only on the `account.updated` webhook — which needs "Listen to
 * events on connected accounts" enabled on the endpoint (see
 * docs/infrastructure.md) and, in local dev, `stripe listen
 * --forward-connect-to`. Easy to miss either, and without it
 * `stripe_connect_charges_enabled` gets stuck false even after the owner
 * finishes onboarding. Cheap to call on every billing page view: it's a
 * no-op once an account has no id, or already reads as enabled.
 */
export async function refreshConnectStatus(): Promise<void> {
  const ctx = await ownerContext();
  if (!ctx.ok) return;

  const { data: billingRow } = await ctx.supabase
    .from("business_billing")
    .select("stripe_connect_account_id, stripe_connect_charges_enabled")
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  const accountId = billingRow?.stripe_connect_account_id as string | null;
  if (!accountId || billingRow?.stripe_connect_charges_enabled) return;

  try {
    // The classic v1 Accounts API still reflects the same underlying
    // account even though startConnectOnboarding creates it via v2, and its
    // flat `charges_enabled` matches exactly what the webhook stores.
    const account = await getStripe().accounts.retrieve(accountId);
    if (account.charges_enabled === billingRow?.stripe_connect_charges_enabled) return;
    const admin = createAdminClient();
    const { error } = await admin
      .from("business_billing")
      .update({ stripe_connect_charges_enabled: account.charges_enabled })
      .eq("business_id", ctx.business.id);
    if (error) console.error("[dashboard] save refreshed Connect status", error);
  } catch (error) {
    console.error("[dashboard] refresh Connect status failed", error);
  }
}

// ---------------------------------------------------------------------------
// Yearly billing
// ---------------------------------------------------------------------------

/**
 * Switches between monthly and yearly. Before launch it only records the
 * choice for startLaunchCheckout. Once live, every item on the subscription
 * moves to the new interval together (Stripe requires one interval per
 * subscription), and the change is invoiced straight away with credit for
 * the unused part of the current period.
 */
export async function changeBillingInterval(interval: BillingInterval): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  if (!BILLING_INTERVALS.includes(interval)) return fail("Choose monthly or yearly.");

  const billing = await loadBilling(ctx.supabase, ctx.business.id);
  if (!billing) return fail("Nothing to change yet.");
  if (billing.billingInterval === interval) return fail(`You're already billed ${interval === "year" ? "yearly" : "monthly"}.`);
  if (billing.cancelAtPeriodEnd) return fail("Keep your plan first, then change how often you're billed.");

  if (isLaunched(billing)) {
    if (!billing.stripeSubscriptionId) return dbError("change billing interval", null);
    try {
      const stripe = getStripe();
      const [subscription, hostingProduct] = await Promise.all([
        stripe.subscriptions.retrieve(billing.stripeSubscriptionId),
        getOrCreateHostingProduct(stripe),
      ]);
      const items = [];
      for (const item of subscription.items.data) {
        // A legacy booking add-on item (no longer sold) moves interval with the plan.
        const isAddon = item.id === billing.stripeBookingAddonItemId;
        const product = isAddon ? await getOrCreateBookingAddonProduct(stripe) : hostingProduct;
        items.push({
          id: item.id,
          price_data: {
            currency: "usd",
            product: product.id,
            unit_amount: isAddon ? bookingAddonPriceCents(interval) : hostingPriceCents(billing.hostingTier, interval),
            recurring: { interval },
          },
        });
      }
      await stripe.subscriptions.update(billing.stripeSubscriptionId, {
        items,
        proration_behavior: "always_invoice",
      });
    } catch (error) {
      console.error("[billing] change billing interval failed", error);
      return { ok: false, error: stripeErrorMessage(error, "Couldn't change how you're billed. Try again.") };
    }
  }

  const { error } = await createAdminClient()
    .from("business_billing")
    .update({ billing_interval: interval })
    .eq("business_id", ctx.business.id);
  if (error) return dbError("change billing interval", error);
  return done();
}

// ---------------------------------------------------------------------------
// Cancel flow
// ---------------------------------------------------------------------------

export type CancelFlowInput = { reason: CancelReason; comment: string };

/**
 * Cancels at the end of the period already paid for: the site stays up
 * until then, and resumeSubscription() undoes it. The reason goes to
 * Stripe's own cancellation_details, our cancellation_feedback table and
 * the support inbox.
 */
export async function cancelSubscription(input: CancelFlowInput): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  if (!isCancelReason(input.reason)) return fail("Choose a reason first.");
  const comment = input.comment.trim().slice(0, 2000);

  const billing = await loadBilling(ctx.supabase, ctx.business.id);
  if (!billing || !isLaunched(billing) || !billing.stripeSubscriptionId) return fail("There's no active plan to cancel.");
  if (billing.cancelAtPeriodEnd) return fail("Your plan is already set to end.");

  let periodEnd: string | null = billing.currentPeriodEnd;
  try {
    const subscription = await getStripe().subscriptions.update(billing.stripeSubscriptionId, {
      cancel_at_period_end: true,
      cancellation_details: { feedback: STRIPE_FEEDBACK[input.reason], comment: comment || undefined },
    });
    const end = subscription.items.data[0]?.current_period_end;
    if (end) periodEnd = new Date(end * 1000).toISOString();
  } catch (error) {
    console.error("[billing] cancel subscription failed", error);
    return { ok: false, error: stripeErrorMessage(error, "Couldn't cancel your plan. Try again.") };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("business_billing")
    .update({ cancel_at_period_end: true, current_period_end: periodEnd })
    .eq("business_id", ctx.business.id);
  if (error) return dbError("cancel subscription", error);

  await recordCancelFlow(ctx.business, billing, input.reason, comment, "cancelled", `Cancelled (ends ${longDate(periodEnd)})`);
  return done();
}

/** Takes the one-time "stay" offer instead of cancelling: a discount on the next monthly invoice. */
export async function acceptRetentionOffer(input: CancelFlowInput): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  if (!isCancelReason(input.reason)) return fail("Choose a reason first.");
  const comment = input.comment.trim().slice(0, 2000);

  const billing = await loadBilling(ctx.supabase, ctx.business.id);
  if (!billing || !isLaunched(billing) || !billing.stripeSubscriptionId) return fail("There's no active plan.");
  if (!retentionOfferAvailable(billing)) return fail("This offer isn't available on your plan.");

  try {
    const stripe = getStripe();
    const coupon = await getOrCreateRetentionCoupon(stripe, RETENTION_OFFER_PERCENT_OFF);
    await stripe.subscriptions.update(billing.stripeSubscriptionId, { discounts: [{ coupon: coupon.id }] });
  } catch (error) {
    console.error("[billing] retention offer failed", error);
    return { ok: false, error: stripeErrorMessage(error, "Couldn't apply the offer. Try again.") };
  }

  const { error } = await createAdminClient()
    .from("business_billing")
    .update({ retention_offer_used_at: new Date().toISOString() })
    .eq("business_id", ctx.business.id);
  if (error) return dbError("retention offer", error);

  await recordCancelFlow(
    ctx.business,
    billing,
    input.reason,
    comment,
    "accepted_offer",
    `Took the ${RETENTION_OFFER_PERCENT_OFF === 100 ? "free month" : `${RETENTION_OFFER_PERCENT_OFF}% offer`} and stayed`
  );
  return done();
}

/** Undoes cancelSubscription() any time before the plan actually ends. */
export async function resumeSubscription(): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const billing = await loadBilling(ctx.supabase, ctx.business.id);
  if (!billing?.stripeSubscriptionId || !billing.cancelAtPeriodEnd) return fail("Your plan isn't set to end.");

  try {
    await getStripe().subscriptions.update(billing.stripeSubscriptionId, { cancel_at_period_end: false });
  } catch (error) {
    console.error("[billing] resume subscription failed", error);
    return { ok: false, error: stripeErrorMessage(error, "Couldn't keep your plan. Try again.") };
  }

  const { error } = await createAdminClient()
    .from("business_billing")
    .update({ cancel_at_period_end: false })
    .eq("business_id", ctx.business.id);
  if (error) return dbError("resume subscription", error);
  return done();
}

const STRIPE_FEEDBACK: Record<CancelReason, "too_expensive" | "unused" | "missing_features" | "switched_service" | "other"> = {
  too_expensive: "too_expensive",
  not_enough_bookings: "unused",
  missing_feature: "missing_features",
  closing_business: "other",
  switching: "switched_service",
  other: "other",
};


async function loadBilling(supabase: ServerClient, businessId: string): Promise<BusinessBilling | null> {
  const { data } = await supabase.from("business_billing").select("*").eq("business_id", businessId).maybeSingle();
  return data ? billingFromRow(data) : null;
}

function isLaunched(billing: BusinessBilling): boolean {
  return billing.subscriptionStatus === "active" || billing.subscriptionStatus === "trialing";
}

function longDate(iso: string | null): string {
  if (!iso) return "at the end of this billing period";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Saves the answer and tells the support inbox. Never blocks the owner if either fails. */
async function recordCancelFlow(
  business: Business,
  billing: BusinessBilling,
  reason: CancelReason,
  comment: string,
  outcome: "cancelled" | "accepted_offer",
  outcomeText: string
): Promise<void> {
  const { error } = await createAdminClient().from("cancellation_feedback").insert({
    business_id: business.id,
    reason,
    comment,
    outcome,
    hosting_tier: billing.hostingTier,
    billing_interval: billing.billingInterval,
  });
  if (error) console.error("[billing] save cancellation feedback failed", error);

  const inbox = process.env.SUPPORT_INBOX_EMAIL;
  if (!inbox) return;
  await sendEmail({
    to: inbox,
    ...cancellationFeedbackStaffEmail({
      businessName: business.name,
      ownerEmail: business.email,
      plan: `${HOSTING_TIER_LABEL[billing.hostingTier]}, billed ${billing.billingInterval === "year" ? "yearly" : "monthly"}`,
      reason: CANCEL_REASONS.find((item) => item.id === reason)?.label ?? reason,
      comment,
      outcome: outcomeText,
    }),
  }).catch((error) => console.error("[billing] cancellation email failed", error));
}

/**
 * "Buy credits": a one-off Stripe Checkout payment on the Glam Site Studios
 * account (our revenue, rule 9), not the salon's connected account. The
 * webhook adds the credit (addCreditsFromSession); the billing page also
 * confirms it on return in case the webhook is slower than the redirect.
 */
export async function startCreditsCheckout(amountCents: number): Promise<PortalResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  if (!usesAiCredits(ctx.business.templateId)) return { ok: false, error: "AI looks aren't part of your template." };
  if (!isValidTopUpCents(amountCents)) {
    return { ok: false, error: `Top-ups start at ${formatMoney(AI_CREDIT_MIN_TOP_UP_CENTS, "USD")}.` };
  }

  const { data: billingRow } = await ctx.supabase
    .from("business_billing")
    .select("stripe_customer_id")
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  const customerId = (billingRow?.stripe_customer_id as string | null) ?? null;

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      ...(customerId ? { customer: customerId } : ctx.business.email ? { customer_email: ctx.business.email } : {}),
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: `AI look credits (${looksAffordable(amountCents)} looks)` },
            unit_amount: amountCents,
          },
          quantity: 1,
        },
      ],
      success_url: `${getDashboardUrl()}/ai-credits?credits=added&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${getDashboardUrl()}/ai-credits?credits=cancelled`,
      metadata: { kind: AI_CREDITS_CHECKOUT_KIND, creditBusinessId: ctx.business.id, amountCents: String(amountCents) },
    });
    if (!session.url) return { ok: false, error: "Couldn't start checkout. Try again." };
    return { ok: true, url: session.url };
  } catch (error) {
    console.error("[billing] credits checkout failed", error);
    return { ok: false, error: "Couldn't start checkout. Try again." };
  }
}

/** Called by the AI credits page right after the "Buy credits" redirect. Idempotent. */
export async function confirmCreditsIfNeeded(sessionId: string): Promise<void> {
  const ctx = await ownerContext();
  if (!ctx.ok) return;
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.metadata?.creditBusinessId !== ctx.business.id) return; // not this business's session
    await addCreditsFromSession(session);
  } catch (error) {
    console.error("[dashboard] confirm credits from session failed", error);
  }
}
