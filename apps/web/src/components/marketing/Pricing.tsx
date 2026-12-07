import { Check } from "lucide-react";
import { BOOKING_ADDON_PRICE_CENTS } from "@glamsite/shared/billing";
import { ownerSignupHref } from "./nav";
import { PricingCards } from "./PricingCards";

/*
 * Every number comes from packages/shared/src/billing.ts, the same constants
 * Stripe Checkout uses. Tier differences are only what the product actually
 * does (email limits, choosing which emails send) plus the human services
 * agreed for each plan.
 */

const dollars = (cents: number) => `$${cents / 100}`;

const EVERY_PLAN = [
  "Your choice of designer template, switch any time",
  "Services, prices, team, gallery and opening hours",
  "Your own yourname.glamsitestudio.com address",
  "Your own domain, connected for you",
  "Enquiries straight to your dashboard",
  "A dedicated account manager",
  "Hosting, security and updates",
];

export function Pricing() {
  const signup = ownerSignupHref();
  return (
    <>
      <PricingCards signupHref={signup} />

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[0.35rem] border border-espresso/12 bg-white p-7 md:p-8">
          <h3 className="text-lg font-extrabold tracking-[-0.03em]">Every plan includes</h3>
          <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {EVERY_PLAN.map((item) => (
              <li key={item} className="flex gap-2.5 text-[15px] leading-snug">
                <Check className="mt-0.5 size-4 shrink-0 text-lacquer" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[0.35rem] bg-clay p-7 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lacquer">Add-on, any plan</p>
          <h3 className="mt-2 text-lg font-extrabold tracking-[-0.03em]">
            Glam Site booking <span className="whitespace-nowrap">+{dollars(BOOKING_ADDON_PRICE_CENTS)}/month</span>
          </h3>
          <p className="mt-3 text-[15px] leading-relaxed text-espresso/80">
            Online booking, appointments, your client list, deposits and payments through your own Stripe account,
            discount codes and client referrals. Add it from your dashboard once your site is live.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-smoke">
            A 1% platform fee applies to booking payments taken online. Already use Fresha, Booksy or another app?
            Add your booking link instead, free on every plan.
          </p>
        </div>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-smoke">
        Prices in US dollars. Building your site is free. On monthly billing you pay $1 when you launch, which covers
        your first month of hosting, then your plan renews at its monthly price. Yearly billing is charged up front at
        10 months&apos; price for 12 and doesn&apos;t include the $1 month. The booking add-on is billed at its normal
        price, monthly or yearly to match your plan. Change plans or cancel any time from your dashboard.
      </p>
    </>
  );
}
