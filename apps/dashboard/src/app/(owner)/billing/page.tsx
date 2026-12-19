import Link from "next/link";
import {
  EMAIL_QUOTA_BY_TIER,
  HOSTING_TIER_LABEL,
  bookingAddonPriceCents,
  hasCampaignsAccess,
  hasLegacyBookingAddonCharge,
  intervalSuffix,
} from "@glamsite/shared/billing";
import { usesAiCredits } from "@glamsite/shared/credits";
import { formatMoney } from "@glamsite/shared/format";
import { PageBody, PageHeader, Panel } from "@/components/page";
import { getDashboardSession } from "@/lib/business";
import { confirmCreditsIfNeeded, refreshConnectStatus } from "./actions";
import { AiCreditsPanel } from "./ai-credits-panel";
import { ConnectStripeButton } from "./connect-stripe-button";
import { EmailCampaignsPanel } from "./email-campaigns-panel";
import { EmailNotificationsForm } from "./email-notifications-form";
import { KeepPlanButton } from "./keep-plan-button";
import { LaunchButton } from "./launch-button";
import { ManageBillingButton } from "./manage-billing-button";
import { PlanPicker } from "./plan-picker";
import { RemoveLegacyBookingAddonButton } from "./remove-legacy-booking-addon-button";

export const dynamic = "force-dynamic";

const STATUS: Record<string, string> = {
  none: "Not started",
  trialing: "Trial",
  active: "Active",
  past_due: "Payment overdue",
  canceled: "Cancelled",
  unpaid: "Unpaid",
  incomplete: "Incomplete",
};

type Props = { searchParams: { checkout?: string; credits?: string; session_id?: string } };

function longDate(iso: string | null): string {
  if (!iso) return "the end of this billing period";
  return new Date(iso).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
}

export default async function BillingPage({ searchParams }: Props) {
  // Re-checks a pending Connect account straight with Stripe before reading
  // the session, instead of trusting the account.updated webhook to have
  // landed by now (see refreshConnectStatus's own comment for why).
  await refreshConnectStatus();
  // Adds bought credits straight from Stripe on return, in case the webhook
  // hasn't landed yet. Safe to repeat: the session id is unique in the ledger.
  if (searchParams.credits === "added" && searchParams.session_id) {
    await confirmCreditsIfNeeded(searchParams.session_id);
  }
  const session = await getDashboardSession();
  const billing = session?.billing;
  const hostingTier = billing?.hostingTier ?? "basic";
  const billingInterval = billing?.billingInterval ?? "month";
  const launched = billing?.subscriptionStatus === "active" || billing?.subscriptionStatus === "trialing";
  const cancelling = launched && (billing?.cancelAtPeriodEnd ?? false);
  return (
    <>
      <PageHeader title="Billing" />
      <PageBody>
        {searchParams.checkout === "cancelled" && !launched ? (
          <div className="rounded-xl border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            Payment wasn&apos;t completed &mdash; nothing was charged. Launch whenever you&apos;re ready.
          </div>
        ) : null}
        <Panel title="Your plan">
          <dl className="grid gap-3 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-muted-foreground">Design</dt>
              <dd className="font-medium">{billing?.designService === "done_for_you" ? "Done-for-you" : "DIY"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Hosting tier</dt>
              <dd className="font-medium">
                {HOSTING_TIER_LABEL[hostingTier]} · {EMAIL_QUOTA_BY_TIER[hostingTier]} emails/month
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Billed</dt>
              <dd className="font-medium">{billingInterval === "year" ? "Yearly" : "Monthly"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Status</dt>
              <dd className="font-medium">
                {cancelling ? "Ending" : STATUS[billing?.subscriptionStatus ?? "none"]}
              </dd>
            </div>
          </dl>
          {cancelling ? (
            <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Your plan ends on {longDate(billing?.currentPeriodEnd ?? null)}. After that your site goes offline and you
              won&apos;t be charged again. Changed your mind? Keep your plan and nothing changes.
              <div>
                <KeepPlanButton />
              </div>
            </div>
          ) : null}
          {launched ? (
            <>
              <p className="mt-5 text-sm text-muted-foreground">
                Manage your card and invoices on Stripe. It opens in the same tab and brings you back here.
              </p>
              <ManageBillingButton />
            </>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">
              Your site stays private until you launch it. Monthly plans are $1 for your first month; yearly plans
              get 2 months free.
            </p>
          )}
        </Panel>

        <Panel
          title="Choose your plan"
          description={
            launched
              ? "Changes apply right away; your next invoice is prorated."
              : "Pick a plan and how often to pay, then launch below."
          }
        >
          <PlanPicker
            currentTier={hostingTier}
            currentInterval={billingInterval}
            currency="USD"
            launched={launched}
            locked={cancelling}
          />
          {!launched ? (
            <div className="mt-5">
              <LaunchButton />
            </div>
          ) : null}
        </Panel>

        {session?.business && usesAiCredits(session.business.templateId) ? (
          <AiCreditsPanel
            businessId={session.business.id}
            notice={
              searchParams.credits === "added" || searchParams.credits === "cancelled" ? searchParams.credits : undefined
            }
          />
        ) : null}

        <Panel title="Online booking" description="Included in every plan. No add-on to buy.">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              {session?.business?.bookingMode === "glamsite"
                ? "On. Clients book services, staff and times on your site, and pay through your own Stripe account."
                : "Online booking, appointments, your client list, deposits and payments, discount codes and client referrals are all part of your plan."}
            </p>
            <Link href="/booking" className="text-sm font-medium text-brand underline-offset-4 hover:underline">
              {session?.business?.bookingMode === "glamsite" ? "Booking settings" : "Set up booking"}
            </Link>
          </div>
          {billing && hasLegacyBookingAddonCharge(billing) ? (
            <div className="mt-5 rounded-xl border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
              You&apos;re still paying the old {formatMoney(bookingAddonPriceCents(billingInterval), "USD")}
              {intervalSuffix(billingInterval)} booking add-on. Booking is now included in your plan, so you can remove
              that charge. Stripe credits the unused part on your next invoice, and booking stays on.
              <div className="mt-3">
                <RemoveLegacyBookingAddonButton />
              </div>
            </div>
          ) : null}
        </Panel>

        <Panel title="Get paid for bookings">
          {billing?.stripeConnectChargesEnabled ? (
            <p className="text-sm text-muted-foreground">
              Connected. Client deposits and payments go straight to your Stripe account. A 1% Glam Site platform fee applies
              to booking payments taken online.
            </p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {billing?.stripeConnectAccountId
                  ? "Onboarding isn't finished yet. Stripe still needs some details before you can accept payments."
                  : "Connect Stripe to accept deposits and payments when clients book online. Funds go straight to your account. We never hold your money. A 1% Glam Site platform fee applies to booking payments taken online."}
              </p>
              <ConnectStripeButton label={billing?.stripeConnectAccountId ? "Finish Stripe setup" : "Connect Stripe"} />
            </>
          )}
        </Panel>

        <EmailNotificationsForm
          settings={session?.emailNotificationSettings ?? null}
          sentCount={session?.emailUsage?.sentCount ?? 0}
          hostingTier={hostingTier}
        />

        {hasCampaignsAccess(hostingTier) ? <EmailCampaignsPanel /> : null}

        {launched && !cancelling ? (
          <Panel title="Cancel plan">
            <p className="text-sm text-muted-foreground">
              Thinking of leaving? You can switch to a cheaper plan above, or cancel. Your site stays live until the end
              of the period you&apos;ve paid for.
            </p>
            <Link
              href="/billing/cancel"
              className="mt-3 inline-block text-sm font-medium text-destructive underline underline-offset-4"
            >
              Cancel my plan
            </Link>
          </Panel>
        ) : null}
      </PageBody>
    </>
  );
}
