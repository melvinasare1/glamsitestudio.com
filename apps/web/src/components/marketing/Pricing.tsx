import { Check } from "lucide-react";
import {
  BOOKING_ADDON_PRICE_CENTS,
  EMAIL_QUOTA_BY_TIER,
  HOSTING_TIER_LABEL,
  HOSTING_TIER_PRICE_CENTS,
} from "@glamsite/shared/billing";
import type { HostingTier } from "@glamsite/shared/types";
import { primaryButton, secondaryButton } from "./brand";
import { ownerSignupHref } from "./nav";

/*
 * Every number comes from packages/shared/src/billing.ts, the same constants
 * Stripe Checkout uses. Tier differences are only what the product actually
 * does (email limits, choosing which emails send) plus the human services
 * agreed for each plan.
 */

const dollars = (cents: number) => `$${cents / 100}`;
const fmt = (n: number) => n.toLocaleString("en-US");

type Tier = {
  id: HostingTier;
  for: string;
  intro?: string;
  features: string[];
  featured?: boolean;
};

const TIERS: Tier[] = [
  {
    id: "basic",
    for: "For independent stylists and new businesses getting online.",
    features: [
      "All website features and a dedicated account manager",
      `${fmt(EMAIL_QUOTA_BY_TIER.basic)} booking emails a month`,
      "Confirmations and cancellations sent automatically",
    ],
  },
  {
    id: "popular",
    for: "For growing salons that want more from their website.",
    intro: `Everything in ${HOSTING_TIER_LABEL.basic}, plus:`,
    features: [
      `${fmt(EMAIL_QUOTA_BY_TIER.popular)} booking emails a month`,
      "Choose which emails are sent",
      "Growth guidance: personal recommendations from your account manager",
    ],
    featured: true,
  },
  {
    id: "premium",
    for: "For busy salons that would rather hand the website over.",
    intro: `Everything in ${HOSTING_TIER_LABEL.popular}, plus:`,
    features: [
      `${fmt(EMAIL_QUOTA_BY_TIER.premium)} booking emails a month`,
      "We set up and maintain your website",
      "Send us your changes and our team makes them",
      "Monthly website check-ins",
    ],
  },
];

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
      <div className="mt-14 grid gap-5 lg:grid-cols-3">
        {TIERS.map((tier) => {
          const label = HOSTING_TIER_LABEL[tier.id];
          const dark = tier.featured;
          return (
            <article
              key={tier.id}
              className={`flex flex-col rounded-[0.35rem] p-7 md:p-8 ${
                dark ? "bg-night text-ivory" : "border border-espresso/12 bg-white text-espresso"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-2xl font-extrabold tracking-[-0.04em]">{label}</h3>
                {dark ? (
                  <span className="rounded-full bg-champagne/20 px-3 py-1 text-xs font-semibold text-champagne">Our pick for most salons</span>
                ) : null}
              </div>
              <p className={`mt-2 min-h-[2.75rem] text-sm leading-relaxed ${dark ? "text-ivory/70" : "text-smoke"}`}>{tier.for}</p>

              <div className={`mt-6 border-t pt-6 ${dark ? "border-white/15" : "border-espresso/10"}`}>
                <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${dark ? "text-champagne" : "text-lacquer"}`}>
                  First month
                </p>
                <p className="mt-1 flex items-baseline gap-2">
                  <span className="text-6xl font-extrabold tracking-[-0.06em]">$1</span>
                </p>
                <p className={`mt-2 text-[15px] ${dark ? "text-ivory/80" : "text-espresso"}`}>
                  Then <strong className="font-extrabold">{dollars(HOSTING_TIER_PRICE_CENTS[tier.id])}/month</strong>, billed monthly
                </p>
              </div>

              <div className={`mt-6 flex-1 border-t pt-6 ${dark ? "border-white/15" : "border-espresso/10"}`}>
                {tier.intro ? <p className="text-sm font-semibold">{tier.intro}</p> : null}
                <ul className={`grid gap-3 ${tier.intro ? "mt-3" : ""}`}>
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex gap-2.5 text-[15px] leading-snug">
                      <Check className={`mt-0.5 size-4 shrink-0 ${dark ? "text-champagne" : "text-lacquer"}`} aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={signup}
                className={`mt-8 px-6 py-3.5 text-[15px] ${
                  dark ? `${primaryButton}` : secondaryButton
                }`}
              >
                Start {label} for $1
              </a>
            </article>
          );
        })}
      </div>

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
        Prices in US dollars. Building your site is free; you pay $1 when you launch it, which covers your first month
        of hosting on the plan you choose. After that your plan renews at its monthly price. The booking add-on is
        billed at its normal price. Change plans or cancel any time from your dashboard.
      </p>
    </>
  );
}
