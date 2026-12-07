import { Star } from "lucide-react";
import { SampleNote, Section, container, h2, sectionPad, type Ground } from "./parts";
import styles from "./hm.module.css";

export type Review = { quote: string; name: string; source: string; rating: number | null };

function Stars({ rating }: { rating: number | null }) {
  if (!rating) return null;
  return (
    <p className="mb-5 flex gap-1" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: rating }, (_, i) => (
        <Star key={i} aria-hidden className="size-4 fill-[var(--hm-candle)] stroke-[var(--hm-candle)]" />
      ))}
    </p>
  );
}

function Signature({ review }: { review: Review }) {
  return (
    <figcaption className="mt-6 text-[0.9375rem]">
      <span className="font-semibold">{review.name}</span>
      {review.source ? <span className="opacity-70"> · {review.source}</span> : null}
    </figcaption>
  );
}

/** Dusk. One review set large, the rest in quieter columns beneath it. */
export function Reviews({ ground, heading, reviews, demo }: { ground: Ground; heading: string; reviews: Review[]; demo: boolean }) {
  const [first, ...rest] = reviews;
  return (
    <Section id="reviews" ground={ground} labelledBy="hm-reviews-title">
      <div className={`${container} ${sectionPad}`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="hm-reviews-title" className={h2}>
            {heading}
          </h2>
          <SampleNote demo={demo}>Sample reviews for the demo. Owners add their own.</SampleNote>
        </div>

        {first ? (
          <figure className="mt-14 md:mt-20">
            <Stars rating={first.rating} />
            <blockquote className={`${styles.display} max-w-[22ch] text-[clamp(2rem,1.3rem+2.8vw,3.75rem)] leading-[1.08]`}>
              &ldquo;{first.quote}&rdquo;
            </blockquote>
            <Signature review={first} />
          </figure>
        ) : null}

        {rest.length ? (
          <div className="mt-16 grid gap-12 border-t border-[color-mix(in_srgb,currentColor_18%,transparent)] pt-12 md:mt-24 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-12">
            {rest.map((review, index) => (
              <figure key={index}>
                <Stars rating={review.rating} />
                <blockquote className="max-w-[44ch] text-[1.125rem] leading-relaxed opacity-90">&ldquo;{review.quote}&rdquo;</blockquote>
                <Signature review={review} />
              </figure>
            ))}
          </div>
        ) : null}
      </div>
    </Section>
  );
}
