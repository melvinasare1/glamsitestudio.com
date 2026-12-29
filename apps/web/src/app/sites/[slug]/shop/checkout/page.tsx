import type { Metadata } from "next";
import { countryOptions } from "@glamsite/shared/checkout";
import { sitePath } from "@glamsite/shared/domain";
import { BookingFrame } from "@/components/booking/BookingFrame";
import { CheckoutFlow, CheckoutNotice } from "@/components/shop/CheckoutFlow";
import { loadCheckoutShop } from "@/lib/shop";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

/** The one product checkout, for every template with a shop. Styled by the business's own brand settings. */
export default async function CheckoutPage({ params }: { params: { slug: string } }) {
  const shop = await loadCheckoutShop(params.slug);
  const homeHref = sitePath(params.slug, "/");

  if (!shop.ok) {
    return (
      <BookingFrame business={shop.business ?? null} homeHref={homeHref}>
        <CheckoutNotice title="Checkout isn't open yet" href={homeHref} linkLabel="Back to site">
          This shop can&apos;t take online orders right now. Nothing has been charged.
        </CheckoutNotice>
      </BookingFrame>
    );
  }

  const { business } = shop;
  return (
    <BookingFrame business={business} homeHref={homeHref}>
      <CheckoutFlow
        slug={business.slug}
        businessName={business.name}
        currency={business.currency}
        homeCountry={business.address.country}
        countries={countryOptions()}
        shopHref={`${homeHref}#shop`}
      />
    </BookingFrame>
  );
}
