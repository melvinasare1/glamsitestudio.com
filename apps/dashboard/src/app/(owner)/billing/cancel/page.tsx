import { redirect } from "next/navigation";
import { HOSTING_TIER_LABEL, RETENTION_OFFER_PERCENT_OFF, retentionOfferAvailable } from "@glamsite/shared/billing";
import { PageBody, PageHeader } from "@/components/page";
import { requireBusiness } from "@/lib/business";
import { CancelFlow } from "./cancel-flow";

export const dynamic = "force-dynamic";

export default async function CancelPlanPage() {
  const { session } = await requireBusiness();
  const billing = session.billing;
  const launched = billing?.subscriptionStatus === "active" || billing?.subscriptionStatus === "trialing";
  if (!billing || !launched || billing.cancelAtPeriodEnd) redirect("/billing");

  return (
    <>
      <PageHeader title="Cancel your plan" description="Sorry to see you go. Two quick questions first." />
      <PageBody className="max-w-2xl">
        <CancelFlow
          planLabel={HOSTING_TIER_LABEL[billing.hostingTier]}
          interval={billing.billingInterval}
          canDowngrade={billing.hostingTier !== "basic"}
          offerPercentOff={retentionOfferAvailable(billing) ? RETENTION_OFFER_PERCENT_OFF : null}
          periodEnd={billing.currentPeriodEnd}
        />
      </PageBody>
    </>
  );
}
