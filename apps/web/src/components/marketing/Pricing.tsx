import { CalendarCheck, Check } from "lucide-react";
import { AddOns } from "./AddOns";
import { ownerSignupHref } from "./nav";
import { PricingCards } from "./PricingCards";

/*
 * Every number comes from packages/shared/src/billing.ts, the same constants
 * Stripe Checkout uses. Tier differences are only what the product actually
 * does (email limits, choosing which emails send) plus the human services
 * agreed for each plan. Glam Site booking is included in every plan
 * (canUseGlamSiteBooking); there is no booking add-on any more.
 */

const EVERY_PLAN = [
  "Your choice of designer template, switch any time",
  "A fully integrated online booking system",
  "Services, prices, team, gallery and opening hours",
  "Your own yourname.glamsitestudio.com address",
  "Your own domain, connected for you",
  "Appointments, enquiries and clients managed from your dashboard",
  "Deposits and online payments through your own Stripe account",
  "A dedicated account manager",
  "Hosting, security and updates",
];

const BOOKING_ITEM = EVERY_PLAN[1];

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
              <li
                key={item}
                className={`flex gap-2.5 text-[15px] leading-snug ${item === BOOKING_ITEM ? "font-semibold" : ""}`}
              >
                <Check className="mt-0.5 size-4 shrink-0 text-lacquer" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[0.35rem] bg-clay p-7 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lacquer">Included in every plan</p>
          <h3 className="mt-2 flex items-center gap-2.5 text-lg font-extrabold tracking-[-0.03em]">
            <CalendarCheck className="size-5 shrink-0 text-lacquer" aria-hidden />
            Glam Site booking
          </h3>
          <p className="mt-3 text-[15px] leading-relaxed text-espresso/80">
            Online booking with service and staff selection, appointments, your client list, deposits and payments
            through your own Stripe account, discount codes and client referrals. No add-on and no extra monthly fee.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-smoke">
            Already use Fresha, Booksy or another booking app? Add your booking link instead, free on every plan.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-2 text-sm leading-relaxed text-smoke">
        <p>
          Prices in US dollars. Building your site is free. On monthly billing you pay $1 when you launch, which covers
          your first month of hosting, then your plan renews at its monthly price. Yearly billing is charged up front at
          10 months&apos; price for 12 and doesn&apos;t include the $1 month. Change plans or cancel any time from your
          dashboard.
        </p>
        <p>
          Online payments are processed through your own connected Stripe account. A 1% Glam Site platform fee applies
          to booking payments taken online.
        </p>
      </div>

      <AddOns />
    </>
  );
}
