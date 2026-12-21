import { createClient } from "@supabase/supabase-js";
import { platformReviewFromRow } from "@glamsite/shared/mappers";
import { publicReviews } from "@glamsite/shared/reviews";
import { siteUrl } from "@glamsite/shared/domain";
import { getSupabaseUrl } from "@glamsite/shared/supabase/env";
import type { PlatformReview } from "@glamsite/shared/types";

export type ShownReview = PlatformReview & { businessName: string; siteHref: string | null };

/** How often the home page picks up newly approved reviews, in seconds. Matches the page's revalidate. */
const REFRESH_SECONDS = 21600;

/**
 * Approved owner reviews for the marketing home page, or [] until there are
 * enough to show (@glamsite/shared/reviews). Never throws: a missing key or a
 * failed read hides the section instead of breaking the page.
 *
 * Uses its own service-role client rather than createAdminClient, whose
 * no-store fetch would turn the statically rebuilt home page into one
 * rendered on every request.
 */
export async function loadShownReviews(): Promise<ShownReview[]> {
  const url = getSupabaseUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  if (!url || !key) return [];

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: REFRESH_SECONDS } }) },
    });
    const { data, error } = await supabase
      .from("platform_reviews")
      .select("*")
      .eq("status", "approved")
      .eq("share_publicly", true)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[home] reviews lookup failed", error.message);
      return [];
    }
    const reviews = publicReviews((data ?? []).map(platformReviewFromRow));
    if (!reviews.length) return [];

    const { data: businesses } = await supabase
      .from("businesses")
      .select("id, name, slug, status, custom_domain, custom_domain_verified")
      .in("id", reviews.map((review) => review.businessId));
    const byId = new Map((businesses ?? []).map((row) => [row.id as string, row]));

    return reviews.map((review) => {
      const business = byId.get(review.businessId);
      return {
        ...review,
        businessName: String(business?.name ?? ""),
        // Link to the salon's own site only while it's live.
        siteHref:
          business && business.status === "live"
            ? siteUrl({
                slug: String(business.slug),
                customDomain: (business.custom_domain as string | null) ?? null,
                customDomainVerified: Boolean(business.custom_domain_verified),
              })
            : null,
      };
    });
  } catch (error) {
    console.error("[home] reviews lookup failed", error);
    return [];
  }
}
