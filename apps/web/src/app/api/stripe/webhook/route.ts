import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { confirmLaunchFromSession } from "@glamsite/shared/billing-sync";
import { addCreditsFromSession, isCreditsCheckout } from "@glamsite/shared/credits-sync";
import { isTemplateCheckout, recordTemplatePurchase } from "@glamsite/shared/template-purchases-sync";
import { formatDayLong, safeTimeZone, zonedParts } from "@glamsite/shared/booking";
import {
  disputeOpenedEmail,
  disputeOpenedStaffNotifyEmail,
  payoutFailedEmail,
  payoutFailedStaffNotifyEmail,
  sendEmail,
} from "@glamsite/shared/email";
import { formatMoney } from "@glamsite/shared/format";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { getDashboardUrl } from "@glamsite/shared/supabase/env";
import { getStripe } from "@glamsite/shared/stripe";
import { confirmBookingPayment } from "@/lib/booking";
import { confirmOrderPayment } from "@/lib/shop";

/**
 * Sign-up (apps/dashboard/src/lib/sign-in-code.ts) creates the business
 * directly, with no payment involved. The Checkout flows that land here for
 * a business are "launch" — the $1 first month of hosting that
 * makes a draft site public (apps/dashboard/src/app/(owner)/billing/actions.ts
 * startLaunchCheckout) — the booking-deposit flow, and the shop checkout
 * flow below, plus AI look credit top-ups (packages/shared/src/credits-sync.ts).
 * Keeps subscription_status in sync afterwards.
 */
export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  // Two Stripe webhook endpoints share this URL: an "Account" endpoint for
  // our own events (hosting checkout.session.completed, subscriptions) and a
  // "Connect" endpoint for connected-account events (salon payments'
  // checkout.session.completed, charge.dispute.created, account.updated,
  // payout.failed) -- Stripe only lets `connect` be set at creation, so
  // these can't be merged into one endpoint, and each has its own signing
  // secret. STRIPE_CONNECT_WEBHOOK_SECRET is optional locally (e.g. only
  // running `stripe listen --forward-to`, not `--forward-connect-to`).
  const secrets = [process.env.STRIPE_WEBHOOK_SECRET, process.env.STRIPE_CONNECT_WEBHOOK_SECRET].filter(
    (value): value is string => Boolean(value)
  );
  if (!signature || !secrets.length) {
    console.error("[stripe webhook] missing signature header or STRIPE_WEBHOOK_SECRET");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const body = await request.text();
  let event: Stripe.Event | undefined;
  for (const secret of secrets) {
    try {
      event = getStripe().webhooks.constructEvent(body, signature, secret);
      break;
    } catch {
      // Try the next secret -- a mismatch here just means this event came
      // from the other endpoint, not that the request is forged.
    }
  }
  if (!event) {
    console.error("[stripe webhook] signature verification failed against every configured secret");
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (isCreditsCheckout(session)) {
          // Checked first: a credits top-up must never reach the launch
          // branch below, which also keys off a business id.
          await addCreditsFromSession(session);
        } else if (isTemplateCheckout(session)) {
          // A premium template purchase; also checked before the launch branch.
          await recordTemplatePurchase(session);
        } else if (session.metadata?.appointmentId) {
          await confirmBookingPayment(session);
        } else if (session.metadata?.orderId) {
          await confirmOrderPayment(session);
        } else if (session.metadata?.businessId) {
          await confirmLaunchFromSession(session);
        }
        break;
      }
      case "checkout.session.async_payment_succeeded": {
        // A shop order paid by a slower method (e.g. bank debit) after its page finished.
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.metadata?.orderId) await confirmOrderPayment(session);
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await syncSubscription(event.data.object as Stripe.Subscription);
        break;
      case "account.updated":
        await syncConnectAccount(event.data.object as Stripe.Account);
        break;
      case "payout.failed":
        await notifyPayoutFailed(event.data.object as Stripe.Payout, event.account);
        break;
      case "charge.dispute.created":
        await notifyDisputeOpened(event.data.object as Stripe.Dispute, event.account);
        break;
      default:
        break;
    }
  } catch (error) {
    console.error(`[stripe webhook] handling ${event.type} failed`, error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

/**
 * Express accounts (stage 5 Connect). Requires "Listen to events on
 * connected accounts" enabled on this endpoint in the Stripe Dashboard —
 * see docs/infrastructure.md.
 */
async function syncConnectAccount(account: Stripe.Account): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin
    .from("business_billing")
    .update({ stripe_connect_charges_enabled: account.charges_enabled })
    .eq("stripe_connect_account_id", account.id);
  if (error) console.error("[stripe webhook] Connect account sync failed", error);
}

/**
 * A connected account's automatic payout to their bank bounced (closed
 * account, bad details, etc. -- unrelated to a Checkout charge, which fails
 * synchronously and never reaches here). Only arrives because "Listen to
 * events on connected accounts" is enabled (docs/infrastructure.md), so the
 * account id comes from `event.account`, not the payout object itself.
 * The money just sits back in the salon's Stripe balance until they fix it,
 * so this alerts the owner (to actually get paid) and support (visibility).
 */
async function notifyPayoutFailed(payout: Stripe.Payout, accountId: string | undefined): Promise<void> {
  const salon = await salonForConnectAccount(accountId);
  if (!salon) return;

  const details = {
    businessName: salon.name,
    amount: formatMoney(payout.amount, (payout.currency || salon.currency).toUpperCase()),
    reason: payout.failure_message || payout.failure_code || "no reason given",
  };
  const billingUrl = `${getDashboardUrl()}/billing`;
  const inboxEmail = process.env.SUPPORT_INBOX_EMAIL;

  const attempts: Promise<unknown>[] = [];
  if (salon.ownerEmail) attempts.push(sendEmail({ to: salon.ownerEmail, ...payoutFailedEmail(details, billingUrl) }));
  if (inboxEmail) attempts.push(sendEmail({ to: inboxEmail, ...payoutFailedStaffNotifyEmail(details) }));
  await Promise.allSettled(attempts);
}

/**
 * A salon's client disputed a booking or shop payment with their bank.
 * Salon payments are direct charges, so the dispute sits on the salon's
 * connected account and only the salon can answer it (in their Stripe
 * Express dashboard): this tells the owner, with the deadline, and support.
 */
async function notifyDisputeOpened(dispute: Stripe.Dispute, accountId: string | undefined): Promise<void> {
  const salon = await salonForConnectAccount(accountId);
  if (!salon) return;

  const dueBy = dispute.evidence_details?.due_by;
  const details = {
    businessName: salon.name,
    amount: formatMoney(dispute.amount, (dispute.currency || salon.currency).toUpperCase()),
    reason: dispute.reason.replace(/_/g, " "),
    respondBy: dueBy ? formatDayLong(zonedParts(new Date(dueBy * 1000), salon.timeZone).ymd) : "",
  };
  const inboxEmail = process.env.SUPPORT_INBOX_EMAIL;

  const attempts: Promise<unknown>[] = [];
  if (salon.ownerEmail) attempts.push(sendEmail({ to: salon.ownerEmail, ...disputeOpenedEmail(details) }));
  if (inboxEmail) attempts.push(sendEmail({ to: inboxEmail, ...disputeOpenedStaffNotifyEmail(details) }));
  await Promise.allSettled(attempts);
}

/**
 * The salon behind a connected-account event. Connect events carry the
 * account id on `event.account`, not on the object itself.
 */
async function salonForConnectAccount(
  accountId: string | undefined
): Promise<{ name: string; ownerEmail: string; currency: string; timeZone: string } | null> {
  if (!accountId) return null;
  const admin = createAdminClient();

  const { data: billing } = await admin
    .from("business_billing")
    .select("business_id")
    .eq("stripe_connect_account_id", accountId)
    .maybeSingle();
  if (!billing) return null;

  const { data: business } = await admin
    .from("businesses")
    .select("name, email, owner_id, currency, timezone")
    .eq("id", billing.business_id as string)
    .maybeSingle();
  if (!business) return null;

  let ownerEmail = ((business.email as string | null) ?? "").trim();
  if (!ownerEmail) {
    const { data } = await admin.auth.admin.getUserById(business.owner_id as string);
    ownerEmail = data.user?.email ?? "";
  }
  return {
    name: business.name as string,
    ownerEmail,
    currency: business.currency as string,
    timeZone: safeTimeZone(business.timezone as string | null),
  };
}

async function syncSubscription(subscription: Stripe.Subscription): Promise<void> {
  const admin = createAdminClient();
  const currentPeriodEnd = subscription.items.data[0]?.current_period_end;
  const interval = subscription.items.data[0]?.price?.recurring?.interval;
  const ended = subscription.status === "canceled";
  const { data: rows, error } = await admin
    .from("business_billing")
    .update({
      subscription_status: subscription.status,
      current_period_end: currentPeriodEnd ? new Date(currentPeriodEnd * 1000).toISOString() : null,
      // Also covers a cancel or undo made in Stripe's own billing page.
      cancel_at_period_end: ended ? false : subscription.cancel_at_period_end,
      ...(interval === "month" || interval === "year" ? { billing_interval: interval } : {}),
    })
    .eq("stripe_subscription_id", subscription.id)
    .select("business_id");
  if (error) {
    console.error("[stripe webhook] subscription sync failed", error);
    return;
  }

  // The plan has actually ended (after cancel-at-period-end, or unpaid):
  // take the site offline. The owner can relaunch from Billing, which
  // starts a new subscription. Draft and paused sites are left as they are.
  if (ended) {
    for (const row of rows ?? []) {
      const { error: pauseError } = await admin
        .from("businesses")
        .update({ status: "paused" })
        .eq("id", row.business_id)
        .eq("status", "live");
      if (pauseError) console.error("[stripe webhook] pause after cancellation failed", row.business_id, pauseError);
    }
  }
}
