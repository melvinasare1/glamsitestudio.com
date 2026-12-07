import { redirect } from "next/navigation";
import Script from "next/script";
import { DashboardShell } from "@/components/dashboard-shell";
import { createClient } from "@glamsite/shared/supabase/server";
import { getWebUrl } from "@glamsite/shared/supabase/env";
import { isAdminEmail } from "@/lib/admin";
import { getDashboardSession } from "@/lib/business";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getDashboardSession();
  if (!session) redirect("/login");

  // Next.js renders this layout and the page at the same time, so returning a
  // screen here doesn't stop the page from running. Redirect instead: owner
  // pages do the same through requireBusiness(), and /no-site lives outside
  // this layout, so there's no loop.
  if (!session.business) redirect(isAdminEmail(session.user.email) ? "/admin" : "/no-site");

  const supabase = await createClient();
  const { count } = await supabase
    .from("appointments")
    .select("id", { count: "exact", head: true })
    .eq("business_id", session.business.id)
    .eq("status", "pending")
    .gte("starts_at", new Date().toISOString());

  return (
    <DashboardShell user={session.user} business={session.business} pendingCount={count ?? 0} webUrl={getWebUrl()}>
      {children}
      {/* Live chat support. Tidio for now — revisit once volume justifies a cheaper provider
          (docs/follow-ups.md). Only loaded once an owner is signed in with a site, not on
          login/signup/reset-password. */}
      <Script src="https://code.tidio.co/u2xn0hjro3vpvokct80evnxhsmqt8qib.js" strategy="afterInteractive" async />
    </DashboardShell>
  );
}
