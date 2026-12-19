import {
  AI_CREDIT_WELCOME_CENTS,
  LOOK_PRICE_CENTS,
  creditBalanceCents,
  looksAffordable,
} from "@glamsite/shared/credits";
import { ensureWelcomeCredit } from "@glamsite/shared/credits-sync";
import { formatMoney } from "@glamsite/shared/format";
import { createClient } from "@glamsite/shared/supabase/server";
import { Panel } from "@/components/page";
import { BuyCreditsButtons } from "./buy-credits-buttons";

/**
 * AI look credits for templates that turn product photos into looks (only
 * Hair Studio for now). Server component: grants the one-off welcome credit,
 * then reads the ledger through the owner's own client, so RLS scopes it.
 */
export async function AiCreditsPanel({ businessId, notice }: { businessId: string; notice?: "added" | "cancelled" }) {
  await ensureWelcomeCredit(businessId);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ai_credit_entries")
    .select("amount_cents")
    .eq("business_id", businessId);
  if (error) console.error("[billing] read ai credits failed", error);
  const balance = creditBalanceCents((data ?? []).map((row) => ({ amountCents: row.amount_cents as number })));
  const looks = looksAffordable(balance);

  return (
    <Panel
      title="AI look credits"
      description={`Your template turns a wig photo into a model wearing it. Each look costs ${formatMoney(
        LOOK_PRICE_CENTS,
        "USD",
      )}, and you approve every result before it goes on your site.`}
    >
      {notice === "added" ? (
        <div className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Thanks! Your credits have been added.
        </div>
      ) : null}
      {notice === "cancelled" ? (
        <div className="mb-4 rounded-xl border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Payment wasn&apos;t completed, so nothing was charged.
        </div>
      ) : null}
      <p className="text-2xl font-semibold">{formatMoney(balance, "USD")}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Enough for {looks} {looks === 1 ? "look" : "looks"}. Every new site starts with{" "}
        {formatMoney(AI_CREDIT_WELCOME_CENTS, "USD")} free. If a look fails, the credit goes back.
      </p>
      <div className="mt-5">
        <BuyCreditsButtons />
      </div>
    </Panel>
  );
}
