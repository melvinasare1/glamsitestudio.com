import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminSignOutButton } from "@/components/admin-sign-out-button";
import { AuthFrame } from "@/components/auth-frame";
import { isAdminEmail } from "@/lib/admin";
import { getDashboardSession } from "@/lib/business";
import { createDraftBusiness } from "@/lib/create-business";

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

  // A login with no site (usually a sign-up that failed halfway): create the
  // draft site now so they can carry on alone. The screen below only shows
  // if that fails too.
  if (session.user.email && (await createDraftBusiness(session.user.id, session.user.email))) redirect("/");

  return (
    <AuthFrame kicker="Glam Site Studios" title="We couldn't set up your site">
      <p className="mt-6 text-sm text-ink-700">
        You&apos;re signed in as {session.user.email}, but we couldn&apos;t create your website just now. Try again
        in a moment. If it keeps happening, email{" "}
        <a href="mailto:hello@glamsitestudio.com" className="font-medium underline underline-offset-4">
          hello@glamsitestudio.com
        </a>{" "}
        and we&apos;ll set it up for you.
      </p>
      <div className="mt-6 flex items-center gap-4 text-sm">
        <Link href="/" className="font-medium underline underline-offset-4">
          Try again
        </Link>
        <AdminSignOutButton />
      </div>
    </AuthFrame>
  );
}
