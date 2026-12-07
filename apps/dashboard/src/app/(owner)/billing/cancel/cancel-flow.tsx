"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CANCEL_REASONS, type CancelReason } from "@glamsite/shared/billing";
import type { BillingInterval } from "@glamsite/shared/types";
import { Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/business";
import { acceptRetentionOffer, cancelSubscription, changeHostingTier } from "../actions";

function longDate(iso: string | null): string {
  if (!iso) return "the end of your billing period";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * Two steps: why (a reason and an optional comment), then one offer to stay
 * before the final cancel. Cancelling ends the plan at the close of the
 * period already paid for; Billing shows a "Keep my plan" button until then.
 */
export function CancelFlow({
  planLabel,
  interval,
  canDowngrade,
  offerPercentOff,
  periodEnd,
}: {
  planLabel: string;
  interval: BillingInterval;
  canDowngrade: boolean;
  /** Percent off the next month if the one-time offer is available, else null. */
  offerPercentOff: number | null;
  periodEnd: string | null;
}) {
  const router = useRouter();
  const [step, setStep] = useState<"why" | "offer">("why");
  const [reason, setReason] = useState<CancelReason | null>(null);
  const [comment, setComment] = useState("");
  const [pending, startTransition] = useTransition();

  function go(action: () => Promise<ActionResult>, success: string) {
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(success);
      router.replace("/billing");
      router.refresh();
    });
  }

  if (step === "why") {
    return (
      <Panel title="Why are you cancelling?" description="Your answer goes straight to us. It helps us make this better.">
        <form
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (reason) setStep("offer");
          }}
        >
          <fieldset className="grid gap-2">
            <legend className="sr-only">Reason</legend>
            {CANCEL_REASONS.map((item) => (
              <label
                key={item.id}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm ${
                  reason === item.id ? "border-brand bg-brand/5" : "border-black/10"
                }`}
              >
                <input
                  type="radio"
                  name="reason"
                  value={item.id}
                  checked={reason === item.id}
                  onChange={() => setReason(item.id)}
                  className="accent-[var(--color-brand,currentColor)]"
                />
                {item.label}
              </label>
            ))}
          </fieldset>
          <label className="grid gap-1.5 text-sm font-medium">
            Anything else you&apos;d like to tell us? (optional)
            <Textarea value={comment} maxLength={2000} rows={4} onChange={(event) => setComment(event.target.value)} />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={!reason}>
              Continue
            </Button>
            <Link href="/billing" className="text-sm font-medium underline underline-offset-4">
              Never mind, keep my plan
            </Link>
          </div>
        </form>
      </Panel>
    );
  }

  const input = { reason: reason!, comment };
  const offerLabel = offerPercentOff === 100 ? "your next month free" : `${offerPercentOff}% off your next month`;

  return (
    <div className="grid gap-5">
      {offerPercentOff ? (
        <Panel title={`Before you go: ${offerLabel}`}>
          <p className="text-sm text-muted-foreground">
            Stay on {planLabel} and we&apos;ll take {offerPercentOff === 100 ? "the whole of" : `${offerPercentOff}% off`} your
            next monthly bill. Nothing else changes, and you can still cancel any time.
          </p>
          <Button
            className="mt-4"
            loading={pending}
            onClick={() => go(() => acceptRetentionOffer(input), "Offer applied. Thanks for staying!")}
          >
            Stay and get {offerLabel}
          </Button>
        </Panel>
      ) : null}

      {reason === "too_expensive" && canDowngrade ? (
        <Panel title="Or move to Starter">
          <p className="text-sm text-muted-foreground">
            Keep your site live for less. Your content, services and team stay as they are.
          </p>
          <Button
            className="mt-4"
            variant="outline"
            loading={pending}
            onClick={() => go(() => changeHostingTier("basic"), "Switched to Starter")}
          >
            Switch to Starter
          </Button>
        </Panel>
      ) : null}

      {reason === "missing_feature" ? (
        <Panel title="Tell us what's missing">
          <p className="text-sm text-muted-foreground">
            Your account manager may be able to help, or it may already be on the way.
          </p>
          <Link href="/support" className="mt-4 inline-block text-sm font-medium underline underline-offset-4">
            Message support
          </Link>
        </Panel>
      ) : null}

      <Panel title="Cancel anyway">
        <p className="text-sm text-muted-foreground">
          {interval === "year" ? "Your plan won't renew. " : ""}Your site stays live until {longDate(periodEnd)}, then goes
          offline. Your content is kept, so you can relaunch from Billing at any time. You can change your mind until
          then.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            variant="destructive"
            loading={pending}
            onClick={() => go(() => cancelSubscription(input), "Your plan has been cancelled")}
          >
            Cancel my plan
          </Button>
          <button type="button" className="text-sm font-medium underline underline-offset-4" onClick={() => setStep("why")}>
            Back
          </button>
        </div>
      </Panel>
    </div>
  );
}
