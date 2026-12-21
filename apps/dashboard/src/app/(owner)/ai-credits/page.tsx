import Link from "next/link";
import {
  LOOK_PRICE_CENTS,
  SPIN_PRICE_CENTS,
  creditBalanceCents,
  creditEntryLabel,
  looksAffordable,
  usesAiCredits,
  type AiCreditKind,
} from "@glamsite/shared/credits";
import { formatMoney } from "@glamsite/shared/format";
import { createClient } from "@glamsite/shared/supabase/server";
import { PageBody, PageHeader, Panel } from "@/components/page";
import { requireBusiness } from "@/lib/business";
import { confirmCreditsIfNeeded } from "../billing/actions";
import { BuyCreditsButtons } from "./buy-credits-buttons";

export const dynamic = "force-dynamic";

/** How many ledger entries the history shows. */
const HISTORY_LIMIT = 100;

type Props = { searchParams: { credits?: string; session_id?: string } };

/**
 * AI credits (Hair Studio): the balance, what each credit was spent on, and
 * top-ups. Reads through the owner's own client, so RLS scopes every query to
 * this business. The welcome credit comes with the template purchase
 * (packages/shared/src/template-purchases-sync.ts), not from this page.
 */
export default async function AiCreditsPage({ searchParams }: Props) {
  // Adds bought credits straight from Stripe on return, in case the webhook
  // hasn't landed yet. Safe to repeat: the session id is unique in the ledger.
  if (searchParams.credits === "added" && searchParams.session_id) {
    await confirmCreditsIfNeeded(searchParams.session_id);
  }
  const { business } = await requireBusiness();
  const supabase = await createClient();

  const [{ data: totals, error: totalsError }, { data: entries, error: entriesError }] = await Promise.all([
    supabase.from("ai_credit_entries").select("amount_cents").eq("business_id", business.id),
    supabase
      .from("ai_credit_entries")
      .select("id, kind, amount_cents, look_job_id, created_at")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false })
      .limit(HISTORY_LIMIT),
  ]);
  if (totalsError || entriesError) console.error("[ai-credits] read ledger failed", totalsError ?? entriesError);
  const balance = creditBalanceCents((totals ?? []).map((row) => ({ amountCents: row.amount_cents as number })));

  // What each charge or refund paid for: the job's kind and its product's name.
  const jobIds = [...new Set((entries ?? []).map((row) => row.look_job_id as string | null).filter((id): id is string => Boolean(id)))];
  const jobs = new Map<string, { kind: "look" | "spin"; productName: string }>();
  if (jobIds.length) {
    const { data: jobRows } = await supabase
      .from("look_jobs")
      .select("id, kind, products(name)")
      .eq("business_id", business.id)
      .in("id", jobIds);
    for (const row of jobRows ?? []) {
      const product = Array.isArray(row.products) ? row.products[0] : row.products;
      jobs.set(String(row.id), {
        kind: row.kind === "spin" ? "spin" : "look",
        productName: String((product as { name?: string } | null)?.name ?? ""),
      });
    }
  }

  const notice = searchParams.credits;
  const onTemplate = usesAiCredits(business.templateId);

  return (
    <>
      <PageHeader
        title="AI credits"
        description="Credits pay for AI looks and 360° spins of your products. You approve every result before it goes on your site."
      />
      <PageBody>
        <Panel
          title="Balance"
          description={`A look costs ${formatMoney(LOOK_PRICE_CENTS, "USD")} and a 360° spin ${formatMoney(
            SPIN_PRICE_CENTS,
            "USD",
          )}. If one fails, the credit goes back.`}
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
          <p className="text-3xl font-semibold">{formatMoney(balance, "USD")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Enough for {looksAffordable(balance)} {looksAffordable(balance) === 1 ? "look" : "looks"} or{" "}
            {Math.floor(Math.max(0, balance) / SPIN_PRICE_CENTS)} {Math.floor(Math.max(0, balance) / SPIN_PRICE_CENTS) === 1 ? "spin" : "spins"}.
          </p>
          {onTemplate ? (
            <div className="mt-5">
              <BuyCreditsButtons />
            </div>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">
              Buying credits needs a template that uses AI looks.{" "}
              <Link href="/templates/hair-studio" className="underline underline-offset-4">
                See Hair Studio
              </Link>
            </p>
          )}
          {onTemplate ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Make looks and spins from each product on the{" "}
              <Link href="/products" className="underline underline-offset-4">
                Products
              </Link>{" "}
              page.
            </p>
          ) : null}
        </Panel>

        <Panel title="History" description="Every credit added or spent, newest first.">
          {(entries ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">What</th>
                  <th className="py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {(entries ?? []).map((row) => {
                  const amount = row.amount_cents as number;
                  const label = creditEntryLabel({
                    kind: row.kind as AiCreditKind,
                    amountCents: amount,
                    job: row.look_job_id ? jobs.get(String(row.look_job_id)) ?? null : null,
                  });
                  return (
                    <tr key={String(row.id)} className="border-b last:border-0">
                      <td className="py-2 pr-4 whitespace-nowrap text-muted-foreground">
                        {new Date(String(row.created_at)).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="py-2 pr-4">{label}</td>
                      <td className={`py-2 text-right tabular-nums ${amount > 0 ? "text-emerald-700" : ""}`}>
                        {amount > 0 ? "+" : "−"}
                        {formatMoney(Math.abs(amount), "USD")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Panel>
      </PageBody>
    </>
  );
}
