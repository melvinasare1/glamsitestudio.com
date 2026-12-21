import { Star } from "lucide-react";
import { averageRating } from "@glamsite/shared/reviews";
import { loadShownReviews } from "@/lib/owner-reviews";
import { Accent, eyebrow, sectionHeading } from "./brand";

function Stars({ rating, className = "size-4" }: { rating: number; className?: string }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          aria-hidden
          className={`${className} ${value <= Math.round(rating) ? "fill-champagne text-champagne" : "text-espresso/20"}`}
        />
      ))}
    </span>
  );
}

/**
 * Reviews from real salon owners, approved by staff in the admin. Renders
 * nothing until there are enough to show (@glamsite/shared/reviews), so the
 * home page never shows an empty or thin reviews section.
 */
export async function OwnerReviews() {
  const reviews = await loadShownReviews();
  if (!reviews.length) return null;
  const average = averageRating(reviews);

  return (
    <section id="owner-reviews" aria-labelledby="owner-reviews-heading" className="scroll-mt-20 bg-ivory">
      <div className="mx-auto max-w-[82rem] px-5 py-16 md:px-8 lg:py-20">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className={eyebrow}>From salon owners</p>
            <h2 id="owner-reviews-heading" className={`${sectionHeading} mt-4`}>
              Loved by the people <Accent>behind the chair.</Accent>
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Stars rating={average} className="size-5" />
            <p className="text-lg font-semibold">
              {average.toFixed(1)} <span className="font-normal text-smoke">from {reviews.length} owners</span>
            </p>
          </div>
        </div>
        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.slice(0, 6).map((review) => (
            <li key={review.businessId} className="flex flex-col rounded-[0.5rem] border border-espresso/10 bg-white p-6">
              <Stars rating={review.rating} />
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-espresso/85">
                &ldquo;{review.quote}&rdquo;
              </blockquote>
              <p className="mt-5 text-sm font-semibold">
                {review.reviewerName}
                {review.reviewerRole ? <span className="font-normal text-smoke">, {review.reviewerRole}</span> : null}
              </p>
              {review.businessName ? (
                review.siteHref ? (
                  <a href={review.siteHref} className="mt-0.5 text-sm text-lacquer underline-offset-4 hover:underline">
                    {review.businessName}
                  </a>
                ) : (
                  <p className="mt-0.5 text-sm text-smoke">{review.businessName}</p>
                )
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
