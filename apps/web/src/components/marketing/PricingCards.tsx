"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import {
  EMAIL_QUOTA_BY_TIER,
  HOSTING_TIER_LABEL,
  MONTHS_CHARGED_PER_YEAR,
  hostingPriceCents,
} from "@glamsite/shared/billing";
import type { BillingInterval, HostingTier } from "@glamsite/shared/types";
import { primaryButton, secondaryButton } from "./brand";

/*
 * The three plan cards with a Monthly / Yearly switch. Prices come from
 * packages/shared/src/billing.ts, the same functions Stripe Checkout uses.
 * Monthly plans start at $1 for the first month; yearly plans pay for
 * MONTHS_CHARGED_PER_YEAR months and get no $1 month.
 */

const dollars = (cents: number) => `$${(cents / 100).toLocaleString("en-US")}`;
const fmt = (n: number) => n.toLocaleString("en-US");
const FREE_MONTHS = 12 - MONTHS_CHARGED_PER_YEAR;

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

export function PricingCards({ signupHref }: { signupHref: string }) {
  const [interval, setInterval] = useState<BillingInterval>("month");
  const yearly = interval === "year";
  return (
    <>
      <div className="mt-14 flex justify-center">
        <div
          role="radiogroup"
          aria-label="Billing"
          className="inline-flex rounded-full border border-espresso/15 bg-white p-1 text-sm font-semibold"
        >
          {(["month", "year"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={interval === value}
              onClick={() => setInterval(value)}
              className={`rounded-full px-5 py-2 transition ${
                interval === value ? "bg-night text-ivory" : "text-espresso hover:bg-espresso/5"
              }`}
            >
              {value === "month" ? "Monthly" : `Yearly · ${FREE_MONTHS} months free`}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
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
                  {yearly ? "Per year" : "First month"}
                </p>
                <p className="mt-1 flex items-baseline gap-2">
                  <span className="text-6xl font-extrabold tracking-[-0.06em]">
                    {yearly ? dollars(hostingPriceCents(tier.id, "year")) : "$1"}
                  </span>
                </p>
                <p className={`mt-2 text-[15px] ${dark ? "text-ivory/80" : "text-espresso"}`}>
                  {yearly ? (
                    <>
                      {FREE_MONTHS} months free, instead of{" "}
                      <strong className="font-extrabold">{dollars(hostingPriceCents(tier.id, "month") * 12)}</strong>
                    </>
                  ) : (
                    <>
                      Then <strong className="font-extrabold">{dollars(hostingPriceCents(tier.id, "month"))}/month</strong>,
                      billed monthly
                    </>
                  )}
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
                href={signupHref}
                className={`mt-8 px-6 py-3.5 text-[15px] ${
                  dark ? `${primaryButton}` : secondaryButton
                }`}
              >
                {yearly ? `Start ${label} yearly` : `Start ${label} for $1`}
              </a>
            </article>
          );
        })}
      </div>
    </>
  );
}
