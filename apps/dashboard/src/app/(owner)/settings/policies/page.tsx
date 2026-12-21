import { PageBody, PageHeader } from "@/components/page";
import { requireBusiness } from "@/lib/business";
import { PoliciesForm } from "./policies-form";

export const dynamic = "force-dynamic";

export default async function PoliciesPage() {
  const { business } = await requireBusiness();
  return (
    <>
      <PageHeader
        title="Policies and terms"
        description="Shown on your website under Salon policies in the footer."
      />
      <PageBody>
        <PoliciesForm business={business} />
      </PageBody>
    </>
  );
}
