import { businessFromRow, platformReviewFromRow } from "@glamsite/shared/mappers";
import { averageRating, MIN_REVIEWS_TO_SHOW, publicReviews } from "@glamsite/shared/reviews";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import type { PlatformReviewStatus } from "@glamsite/shared/types";
import { EmptyState, PageBody, PageHeader, Panel } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { ReviewStatusButtons } from "./review-status-buttons";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<PlatformReviewStatus, string> = {
  pending: "Waiting for approval",
  approved: "Approved",
  hidden: "Hidden",
};

/** Staff-only: owner reviews of Glam Site Studios (gated by requireAdmin() in admin/layout.tsx). */
export default async function AdminReviewsPage() {
  const supabase = createAdminClient();
  const [{ data: reviewRows, error }, { data: businessRows }] = await Promise.all([
    supabase.from("platform_reviews").select("*").order("created_at", { ascending: false }),
    supabase.from("businesses").select("id, name, slug"),
  ]);
  if (error) console.error("[admin/reviews] load failed", error.message);

  const reviews = (reviewRows ?? []).map(platformReviewFromRow);
  const nameById = new Map((businessRows ?? []).map(businessFromRow).map((business) => [business.id, business.name || business.slug]));
  const shown = publicReviews(reviews);
  const shareable = reviews.filter((review) => review.status === "approved" && review.sharePublicly).length;

  return (
    <>
      <PageHeader
        title="Reviews"
        description={
          shown.length
            ? `The home page shows ${shown.length} reviews, averaging ${averageRating(shown)} stars.`
            : `The home page shows reviews once ${MIN_REVIEWS_TO_SHOW} are approved and shared. ${shareable} so far.`
        }
      />
      <PageBody>
        {reviews.length ? (
          reviews.map((review) => (
            <Panel
              key={review.businessId}
              title={`${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}  ${nameById.get(review.businessId) ?? "Unknown business"}`}
              description={`${review.reviewerName}${review.reviewerRole ? `, ${review.reviewerRole}` : ""} · ${new Date(review.createdAt).toLocaleDateString("en-GB")}`}
              actions={<ReviewStatusButtons businessId={review.businessId} status={review.status} />}
            >
              <p className="whitespace-pre-line text-sm">{review.quote}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={review.status === "approved" ? "default" : "outline"}>{STATUS_LABEL[review.status]}</Badge>
                {review.sharePublicly ? null : <Badge variant="outline">Private: not for the website</Badge>}
              </div>
            </Panel>
          ))
        ) : (
          <EmptyState title="No reviews yet">Owners are asked 14 days after their site goes live.</EmptyState>
        )}
      </PageBody>
    </>
  );
}
