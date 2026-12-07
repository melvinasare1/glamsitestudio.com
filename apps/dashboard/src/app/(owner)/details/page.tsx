import Link from "next/link";
import { PageBody, PageHeader, Panel } from "@/components/page";
import { requireBusiness } from "@/lib/business";
import { DetailsForm } from "./details-form";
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
          <p className="mt-2 text-sm text-muted-foreground">
            Connecting your own domain from here is coming soon. Until then, your dedicated account manager will set
            it up for you. Just send the domain you&apos;d like to use from{" "}
            <Link href="/support" className="font-medium text-foreground underline underline-offset-4">
              Support
            </Link>
            .
          </p>
        </Panel>
      </PageBody>
    </>
  );
}
