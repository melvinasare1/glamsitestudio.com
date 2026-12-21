import { productFromRow } from "@glamsite/shared/mappers";
import { createClient } from "@glamsite/shared/supabase/server";
import { PageBody, PageHeader } from "@/components/page";
import { requireBusiness } from "@/lib/business";
import { STORE_ENABLED } from "@/lib/store";
import { notFound } from "next/navigation";
import { openSpins } from "@/lib/spins";
import { usesAiCredits } from "@glamsite/shared/credits";
import { ProductsManager } from "./products-manager";

export const dynamic = "force-dynamic";
// "Create look" runs an image model and background removal in one request;
// finishing a 360° spin removes 36 backgrounds in one request.
export const maxDuration = 120;

export default async function ProductsPage() {
  if (!STORE_ENABLED) notFound();
  const { business } = await requireBusiness();
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").eq("business_id", business.id).order("position");
  const spins = usesAiCredits(business.templateId) ? await openSpins(supabase, business.id) : {};

  return (
    <>
      <PageHeader
        title="Products"
        description="Retail items you sell alongside your booking site, like wigs, extensions or hair care. Shown on your site if you add a shop section."
      />
      <PageBody>
        <ProductsManager businessId={business.id} products={(data ?? []).map(productFromRow)} currency={business.currency} templateId={business.templateId} openSpins={spins} />
      </PageBody>
    </>
  );
}
