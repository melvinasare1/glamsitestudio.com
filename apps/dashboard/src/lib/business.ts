import { unstable_noStore as noStore } from "next/cache";
import { redirect } from "next/navigation";
import {
  BUSINESS_COLUMNS,
  billingFromRow,
  businessFromRow,
  emailNotificationSettingsFromRow,
  emailUsageFromRow,
} from "@glamsite/shared/mappers";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { isSupabaseConfigured } from "@glamsite/shared/supabase/env";
import { createClient } from "@glamsite/shared/supabase/server";
import type { Business, BusinessBilling, EmailNotificationSettings, EmailUsage, OwnerUser } from "@glamsite/shared/types";
import { isAdminEmail } from "@/lib/admin";

export type ServerClient = Awaited<ReturnType<typeof createClient>>;

export type DashboardSession = {
  user: OwnerUser;
  business: Business | null;
  billing: BusinessBilling | null;
  emailNotificationSettings: EmailNotificationSettings | null;
  emailUsage: EmailUsage | null;
};

/** "2026-11", matching the `year_month` check constraint on `email_usage`. */
function currentYearMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

/** The signed-in owner and their business. One business per owner for now. */
export async function getDashboardSession(): Promise<DashboardSession | null> {
  noStore();
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: row, error } = await supabase
    .from("businesses")
    .select(BUSINESS_COLUMNS)
    .eq("owner_id", user.id)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  if (error) console.error("[dashboard] business lookup failed", error.message);

  let billing: BusinessBilling | null = null;
  let emailNotificationSettings: EmailNotificationSettings | null = null;
  let emailUsage: EmailUsage | null = null;
  if (row) {
    const [{ data: billingRow }, { data: settingsRow }, { data: usageRow }] = await Promise.all([
      supabase.from("business_billing").select("*").eq("business_id", row.id).maybeSingle(),
      supabase.from("email_notification_settings").select("*").eq("business_id", row.id).maybeSingle(),
      supabase
        .from("email_usage")
        .select("*")
        .eq("business_id", row.id)
        .eq("year_month", currentYearMonth())
        .maybeSingle(),
    ]);
    billing = billingRow ? billingFromRow(billingRow) : null;
    emailNotificationSettings = settingsRow ? emailNotificationSettingsFromRow(settingsRow) : null;
    emailUsage = usageRow ? emailUsageFromRow(usageRow) : null;
  }

  const business = row ? businessFromRow(row) : null;
  if (business) business.previewToken = await ownPreviewToken(business.id, user.id);

  return {
    user: { id: user.id, email: user.email ?? null },
    business,
    billing,
    emailNotificationSettings,
    emailUsage,
  };
}

/**
 * The owner's draft-preview token. Owners can't select preview_token with
 * their own key (it's hidden from anon and authenticated so it isn't readable
 * for every live business), so read it with the service role, scoped to this
 * business and this owner.
 */
async function ownPreviewToken(businessId: string, ownerId: string): Promise<string> {
  try {
    const { data, error } = await createAdminClient()
      .from("businesses")
      .select("preview_token")
      .eq("id", businessId)
      .eq("owner_id", ownerId)
      .maybeSingle();
    if (error) console.error("[dashboard] preview token lookup failed", error.message);
    return typeof data?.preview_token === "string" ? data.preview_token : "";
  } catch (err) {
    console.error("[dashboard] service role missing", err);
    return "";
  }
}

/**
 * The business for the current page. Redirects rather than throwing: the
 * owner layout and its page render in parallel, so a page can run for a
 * signed-in user with no business even though the layout would turn them
 * away, and a throw here used to surface as the generic error page.
 */
export async function requireBusiness(): Promise<{ session: DashboardSession; business: Business }> {
  const session = await getDashboardSession();
  if (!session) redirect("/login");
  if (!session.business) redirect(isAdminEmail(session.user.email) ? "/admin" : "/no-site");
  return { session, business: session.business };
}

export type ActionResult = { ok: true } | { ok: false; error: string };

export const fail = (error: string): ActionResult => ({ ok: false, error });

/**
 * For server actions: the owner's Supabase client (RLS applies) and their business.
 * Every write below goes through this, so it is always scoped to one business (rule 7).
 */
export async function ownerContext(): Promise<
  { ok: true; supabase: ServerClient; business: Business } | { ok: false; error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Your session has ended. Log in again." };

  const { data: row } = await supabase
    .from("businesses")
    .select(BUSINESS_COLUMNS)
    .eq("owner_id", user.id)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  if (!row) return { ok: false, error: "No business is linked to this account." };

  return { ok: true, supabase, business: businessFromRow(row) };
}

/** Log a database error and return a message an owner can act on. */
export function dbError(context: string, error: { message: string; code?: string } | null): ActionResult {
  console.error(`[dashboard] ${context}`, error);
  return fail("Something went wrong saving that. Please try again.");
}
