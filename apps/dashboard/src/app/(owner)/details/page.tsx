import { PageBody, PageHeader, Panel } from "@/components/page";
import { requireBusiness } from "@/lib/business";
import { DetailsForm } from "./details-form";
import { DomainHelp } from "./domain-help";
import { SlugForm } from "./slug-form";

export const dynamic = "force-dynamic";

export default async function DetailsPage() {
  const { business } = await requireBusiness();
  return (
    <>
      <PageHeader title="Business details" />
      <PageBody>
        <DetailsForm business={business} />
        <Panel title="Web address">
          <SlugForm slug={business.slug} isLive={business.status === "live"} />
          {business.customDomain ? (
            <p className="mt-4 text-sm">
              Your site is also at <span className="font-medium">{business.customDomain}</span>
              {business.customDomainVerified ? "" : " (waiting for DNS)"}.
            </p>
          ) : null}
          <DomainHelp hasDomain={Boolean(business.customDomain)} />
        </Panel>
      </PageBody>
    </>
  );
}
