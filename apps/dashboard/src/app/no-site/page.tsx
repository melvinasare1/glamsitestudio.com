import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminSignOutButton } from "@/components/admin-sign-out-button";
import { AuthFrame } from "@/components/auth-frame";
import { isAdminEmail } from "@/lib/admin";
import { getDashboardSession } from "@/lib/business";

export const dynamic = "force-dynamic";

/**
 * Where a signed-in user with no business lands (owner layout and
 * requireBusiness() redirect here). Outside the (owner) group on purpose, so
 * it never renders owner pages that need a business.
 */
export default async function NoSitePage() {
  const session = await getDashboardSession();
  if (!session) redirect("/login");
  if (session.business) redirect("/");
  if (isAdminEmail(session.user.email)) redirect("/admin");

  return (
    <AuthFrame kicker="Glam Site Studios" title="Your site isn't set up yet">
      <p className="mt-6 text-sm text-ink-700">
        You&apos;re signed in as {session.user.email}, but there&apos;s no website linked to this account. If you
        bought a template, contact us and we&apos;ll connect it. Otherwise, start from the{" "}
        <a href="/signup" className="font-medium underline underline-offset-4">
          sign-up page
        </a>
        .
      </p>
      <div className="mt-6 flex items-center gap-4 text-sm">
        <Link href="/" className="font-medium underline underline-offset-4">
          Check again
        </Link>
        <AdminSignOutButton />
      </div>
    </AuthFrame>
  );
}
