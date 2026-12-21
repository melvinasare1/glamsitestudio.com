"use client";

import { useState, useTransition } from "react";
import { AI_CREDIT_TOP_UP_OPTIONS, looksAffordable } from "@glamsite/shared/credits";
import { formatMoney } from "@glamsite/shared/format";
import { Button } from "@/components/ui/button";
import { startCreditsCheckout } from "../billing/actions";

/** One button per top-up amount; each redirects to Stripe Checkout, like LaunchButton. */
export function BuyCreditsButtons() {
  const [pending, startTransition] = useTransition();
  const [chosen, setChosen] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  function buy(amountCents: number) {
    setError(null);
    setChosen(amountCents);
    startTransition(async () => {
      const result = await startCreditsCheckout(amountCents);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      window.location.href = result.url;
    });
  }

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        {AI_CREDIT_TOP_UP_OPTIONS.map((amount) => (
          <Button
            key={amount}
            variant={amount === AI_CREDIT_TOP_UP_OPTIONS[0] ? "default" : "outline"}
            loading={pending && chosen === amount}
            disabled={pending}
            onClick={() => buy(amount)}
          >
            Add {formatMoney(amount, "USD")} · {looksAffordable(amount)} looks
          </Button>
        ))}
      </div>
      {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
