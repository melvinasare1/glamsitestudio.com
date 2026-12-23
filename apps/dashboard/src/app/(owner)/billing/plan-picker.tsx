"use client";

import {
  EMAIL_QUOTA_BY_TIER,
  HOSTING_TIER_LABEL,
  HOSTING_TIERS,
  MONTHS_CHARGED_PER_YEAR,
  hostingPriceCents,
  intervalSuffix,
} from "@glamsite/shared/billing";
import { formatMoney } from "@glamsite/shared/format";
import type { BillingInterval, HostingTier } from "@glamsite/shared/types";
import { Button } from "@/components/ui/button";
import { useAction } from "@/lib/use-action";
import { changeBillingInterval, changeHostingTier } from "./actions";

const FREE_MONTHS = 12 - MONTHS_CHARGED_PER_YEAR;

export function PlanPicker({
  currentTier,
  currentInterval,
  currency,
  launched,
  inFirstMonth = false,
  locked,
}: {
  currentTier: HostingTier;
  currentInterval: BillingInterval;
  currency: string;
  launched: boolean;
  /** Live and still in the $1 first month: nothing is charged until it ends. */
  inFirstMonth?: boolean;
  /** The plan is set to end; changes wait until the owner keeps it. */
  locked: boolean;
}) {
  const { pending, run } = useAction();

  function switchInterval(interval: BillingInterval) {
    if (interval === currentInterval) return;
    if (
      launched &&
      !window.confirm(
        inFirstMonth
          ? `Switch to ${interval === "year" ? "yearly" : "monthly"} billing? Nothing changes during your $1 first month; your first ${
              interval === "year" ? "yearly" : "monthly"
            } bill comes when it ends.`
          : interval === "year"
          ? "Switch to yearly billing? You'll be charged for the year now, minus what's left of this month."
          : "Switch to monthly billing? What's left of your year is kept as credit for your next invoices."
      )
    ) {
      return;
    }
    run(() => changeBillingInterval(interval), interval === "year" ? "Switched to yearly billing" : "Switched to monthly billing");
  }

  return (
    <div className="grid gap-4">
      <div className="inline-flex w-fit rounded-full border border-black/10 p-1 text-sm" role="group" aria-label="Billing">
        {(["month", "year"] as const).map((interval) => (
          <button
            key={interval}
            type="button"
            disabled={pending || locked}
            aria-pressed={interval === currentInterval}
            onClick={() => switchInterval(interval)}
            className={`rounded-full px-4 py-1.5 font-medium transition disabled:opacity-60 ${
              interval === currentInterval ? "bg-brand text-white" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {interval === "month" ? "Monthly" : `Yearly · ${FREE_MONTHS} months free`}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {HOSTING_TIERS.map((tier) => {
          const active = tier === currentTier;
          return (
            <div key={tier} className={`rounded-xl border p-4 ${active ? "border-brand bg-brand/5" : "border-black/10"}`}>
              <p className="font-medium">{HOSTING_TIER_LABEL[tier]}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatMoney(hostingPriceCents(tier, currentInterval), currency)}
                {intervalSuffix(currentInterval)} · {EMAIL_QUOTA_BY_TIER[tier]} emails/month
              </p>
              <Button
                className="mt-3 w-full"
                variant={active ? "secondary" : "outline"}
                size="sm"
                disabled={active || pending || locked}
                loading={pending}
                onClick={() => run(() => changeHostingTier(tier), `Switched to ${HOSTING_TIER_LABEL[tier]}`)}
              >
                {active ? "Current plan" : HOSTING_TIERS.indexOf(tier) < HOSTING_TIERS.indexOf(currentTier) ? "Downgrade" : "Upgrade"}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
