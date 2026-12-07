import { redirect } from "next/navigation";
import Script from "next/script";
import { DashboardShell } from "@/components/dashboard-shell";
import { createClient } from "@glamsite/shared/supabase/server";
import { getWebUrl } from "@glamsite/shared/supabase/env";
import { tawkSnippet } from "@glamsite/shared/support-chat";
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
      {/* Live chat support: Tawk.to (free), the same inbox as the marketing site's chat.
          Only loaded once an owner is signed in with a site, not on login/signup/reset-password.
          Passes the owner's business and email so we know who's asking. */}
      <Script id="tawk-to" strategy="afterInteractive">
        {tawkSnippet({ name: session.business.name, email: session.user.email ?? "" })}
      </Script>
    </DashboardShell>
  );
}
