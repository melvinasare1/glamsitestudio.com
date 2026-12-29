import { productFromRow } from "@glamsite/shared/mappers";
import { templateShowsSection } from "@glamsite/shared/templates";
import { createClient } from "@glamsite/shared/supabase/server";
import { PageBody, PageHeader } from "@/components/page";
import { requireBusiness } from "@/lib/business";
import Link from "next/link";
import { notFound } from "next/navigation";
import { openSpins } from "@/lib/spins";
import { usesAiCredits } from "@glamsite/shared/credits";
import { ProductsManager } from "./products-manager";

export const dynamic = "force-dynamic";
// "Create look" runs an image model and background removal in one request;
// finishing a 360° spin removes 36 backgrounds in one request.
export const maxDuration = 120;

export default async function ProductsPage() {
  const { session, business } = await requireBusiness();
  // Only templates with a shop sell products.
  if (!templateShowsSection(business.templateId, "shop")) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").eq("business_id", business.id).order("position");
  const spins = usesAiCredits(business.templateId) ? await openSpins(supabase, business.id) : {};

  return (
    <>
      <PageHeader
        title="Products"
        description="Retail items you sell on your site, like wigs, extensions or hair care, each with its own price and delivery fee."
      />
      <PageBody>
        {session.billing?.stripeConnectChargesEnabled ? null : (
          <p className="rounded-xl border border-black/5 bg-mist/60 px-4 py-3 text-sm">
            Clients can&apos;t check out yet.{" "}
            <Link href="/billing" className="font-medium underline underline-offset-4">Connect Stripe in Billing</Link> so payments go straight to you.
          </p>
        )}
        <ProductsManager businessId={business.id} products={(data ?? []).map(productFromRow)} currency={business.currency} templateId={business.templateId} openSpins={spins} />
      </PageBody>
    </>
  );
}
