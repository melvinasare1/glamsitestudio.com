import { Star } from "lucide-react";
import { SampleNote, Stroke, container, h2 } from "./parts";
import type { Pigment } from "./pigment";
import styles from "./study.module.css";

type Review = { quote: string; name: string; source: string; rating: number | null };

/** What clients say, each on its own painted stroke, stepped across the page like test swatches down a sheet of paper. */
export function Reviews({ heading, reviews, sample, pigments }: { heading: string; reviews: Review[]; sample: boolean; pigments: Pigment[] }) {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="overflow-hidden py-20 lg:py-32">
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="reviews-title" className={h2}>
            {heading}
          </h2>
          <SampleNote demo={sample}>Sample reviews, shown until real ones are added.</SampleNote>
        </div>
        <ul className={`${styles.reviews} mt-10 lg:mt-14`}>
          {reviews.slice(0, 6).map((review, index) => {
            const paint = pigments[index % pigments.length];
            return (
              <li key={`${review.name}-${index}`} className={styles.review} style={{ color: paint.text }}>
                <Stroke color={paint.color} variant={index} blend className="inset-0 h-full w-full" />
                <figure className="relative z-10">
                  {review.rating ? (
                    <p className="mb-3 flex gap-0.5">
                      {Array.from({ length: review.rating }).map((_, star) => (
                        <Star key={star} aria-hidden className="size-4 fill-current" strokeWidth={0} />
                      ))}
                      <span className="sr-only">{review.rating} out of 5 stars</span>
                    </p>
                  ) : null}
                  <blockquote className={`text-pretty font-medium leading-[1.35] ${review.quote.length > 220 ? "text-[1.125rem]" : "text-[1.3125rem] lg:text-[1.625rem]"}`}>
                    &ldquo;{review.quote}&rdquo;
                  </blockquote>
                  {review.name || review.source ? (
                    <figcaption className="mt-4 text-[1rem]">
                      <span className="font-semibold">{review.name}</span>
                      {review.source ? <span>{review.name ? ", " : ""}via {review.source}</span> : null}
                    </figcaption>
                  ) : null}
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
