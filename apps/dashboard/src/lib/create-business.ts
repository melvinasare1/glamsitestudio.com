import { randomBytes } from "node:crypto";
import { slugProblem, slugify } from "@glamsite/shared/domain";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { randomLaunchTemplateId } from "@glamsite/shared/templates";

/**
 * Where a brand-new business starts. Owners change country, currency and
 * time zone in Business details, and booking under Rules. Every new site
 * takes bookings through Glam Site booking from the start.
 */
const NEW_BUSINESS_DEFAULTS = {
  country: "US",
  currency: "USD",
  timezone: "America/New_York",
  booking_mode: "glamsite",
} as const;

function randomSuffix(): string {
  return randomBytes(3).toString("hex");
}

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "my";
  const clean = local.replace(/[^a-zA-Z0-9]+/g, " ").trim() || "My";
  const capitalized = clean.charAt(0).toUpperCase() + clean.slice(1);
  return `${capitalized}'s site`.slice(0, 120);
}

/**
 * Creates an empty draft site for a signed-in owner who has none, with its
 * billing, booking and email settings rows. Used at sign-up, and again
 * whenever an account turns up without a business (a sign-up that failed
 * halfway), so nobody is left with a login and no site.
 *
 * Returns false only when the business row itself couldn't be created.
 * Server-only: uses the service-role client.
 */
export async function createDraftBusiness(ownerId: string, rawEmail: string): Promise<boolean> {
  const admin = createAdminClient();
  const email = rawEmail.trim().toLowerCase();

  // Another request (or the original sign-up) may have created it already.
  const { data: existing } = await admin.from("businesses").select("id").eq("owner_id", ownerId).limit(1).maybeSingle();
  if (existing) return true;

  const name = nameFromEmail(email);
  const baseSlug = slugify(email.split("@")[0] ?? "") || "site";

  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = attempt === 0 ? baseSlug : `${baseSlug}-${randomSuffix()}`;
    if (slugProblem(slug)) continue;

    const { data: business, error: businessError } = await admin
      .from("businesses")
      .insert({
        owner_id: ownerId,
        name,
        slug,
        template_id: randomLaunchTemplateId(),
        email,
        // Most new owners are in the US. Set here rather than by changing the
        // column defaults, so no migration is needed; owners can still change
        // all three in Business details.
        ...NEW_BUSINESS_DEFAULTS,
      })
      .select("id")
      .single();

    if (!businessError && business) {
      const [billing, booking, emailSettings] = await Promise.all([
        admin.from("business_billing").insert({ business_id: business.id }),
        admin.from("booking_settings").insert({ business_id: business.id }),
        admin.from("email_notification_settings").insert({ business_id: business.id }),
      ]);
      if (billing.error || booking.error || emailSettings.error) {
        console.error("[signup] supporting rows failed", billing.error, booking.error, emailSettings.error);
      }
      return true;
    }

    if (businessError?.code !== "23505") {
      console.error("[signup] business insert failed", businessError);
      return false;
    }
    // 23505 = slug already taken, retry with a random suffix.
  }
  return false;
}
