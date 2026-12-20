import { Star } from "lucide-react";
import { Kicker, SampleNote, container, h2 } from "./parts";
import styles from "./sundown.module.css";

type Review = { quote: string; name: string; source: string; rating: number | null };

const TILTS = ["-1deg", "0.8deg", "-0.4deg", "1.2deg"];

/**
 * Guest reviews as the backs of postcards on the sun-yellow ground: the
 * message on the left, a perforated stamp and the signature on the address
 * lines to the right. The stamp carries the star rating when there is one,
 * otherwise a small sun.
 */
export function Notes({ heading, reviews, demo }: { heading: string; reviews: Review[]; demo: boolean }) {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="border-y-2 border-[var(--sc-navy)] bg-[var(--sc-sun)] py-20 text-[var(--sc-on-sun)] md:py-28">
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div>
            <Kicker className="bg-[var(--sc-navy)] text-[var(--sc-chalk)]">Guest reviews</Kicker>
            <h2 id="reviews-title" className={`${h2} mt-5`}>
              {heading}
            </h2>
          </div>
          <SampleNote demo={demo}>Sample reviews, shown until real ones are added.</SampleNote>
        </div>

        <ul className={`mt-12 grid gap-8 md:mt-16 ${reviews.length >= 3 ? "lg:grid-cols-3" : reviews.length === 2 ? "md:grid-cols-2" : "max-w-[44rem]"}`}>
          {reviews.slice(0, 6).map((review, index) => (
            <li key={`${review.name}-${index}`}>
              <figure
                className={`${styles.postcard} grid h-full grid-cols-[1fr_auto] gap-5 !p-6 text-[var(--sc-navy)] sm:!p-7`}
                style={{ "--tilt": TILTS[index % TILTS.length] } as React.CSSProperties}
              >
                <blockquote className="border-r-2 border-dotted border-[color-mix(in_srgb,var(--sc-navy)_30%,transparent)] pr-5 text-[1.125rem] leading-[1.55]">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>
                <div className="flex w-[5.5rem] flex-col">
                  <div className={`${styles.stamp} flex aspect-[4/5] w-full flex-col items-center justify-center gap-1 p-2 text-center`}>
                    {review.rating ? (
                      <>
                        <span className="flex" aria-hidden>
                          {Array.from({ length: review.rating }).map((_, star) => (
                            <Star key={star} className="size-3 fill-current" strokeWidth={0} />
                          ))}
                        </span>
                        <span aria-hidden className={`${styles.sign} text-[1.25rem]`}>{review.rating}/5</span>
                        <span className="sr-only">{review.rating} out of 5 stars</span>
                      </>
                    ) : (
                      <span aria-hidden className="size-9 rounded-full bg-[var(--sc-sun)]" />
                    )}
                  </div>
                  <figcaption className="mt-auto pt-6 text-[0.875rem] leading-snug">
                    <span className="block border-b-2 border-[color-mix(in_srgb,var(--sc-navy)_25%,transparent)] pb-1 font-bold">{review.name}</span>
                    {review.source ? <span className="block border-b-2 border-[color-mix(in_srgb,var(--sc-navy)_25%,transparent)] py-1">{review.source}</span> : null}
                  </figcaption>
                </div>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
