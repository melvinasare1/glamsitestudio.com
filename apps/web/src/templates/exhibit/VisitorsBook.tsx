import { SampleNote, container, mono } from "./parts";
import styles from "./exhibit.module.css";

type Review = { quote: string; name: string; source: string; rating: number | null };

/**
 * Reviews as the show's visitors' book, on a whole field of the show colour:
 * the first entry set large, the rest as signed entries in columns. Ratings
 * are written out ("5 / 5"), never drawn as stars.
 */
export function VisitorsBook({ heading, reviews, demo }: { heading: string; reviews: Review[]; demo: boolean }) {
  const [lead, ...rest] = reviews;
  const signature = (review: Review) => (
    <footer className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
      {review.name ? <cite className="text-[1rem] font-semibold not-italic">{review.name}</cite> : null}
      <span className={`${mono} opacity-80`}>
        {[review.source, review.rating ? `${review.rating} / 5` : ""].filter(Boolean).join(" · ")}
        {review.rating ? <span className="sr-only"> stars</span> : null}
      </span>
    </footer>
  );

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-[var(--ex-show)] py-20 text-[var(--ex-on-show)] md:py-28">
      <div className={container}>
        <h2 id="reviews-title" className={`${styles.vinyl} text-[clamp(1.75rem,1.3rem+1.6vw,2.75rem)]`}>
          {heading}
        </h2>

        {lead ? (
          <figure className="mt-10 border-t border-[color-mix(in_srgb,currentColor_35%,transparent)] pt-10 md:mt-14 md:pt-14">
            <blockquote className={`${styles.vinyl} max-w-[22ch] text-[clamp(2.25rem,1.2rem+3.9vw,5.25rem)] leading-[0.98]`}>
              &ldquo;{lead.quote}&rdquo;
            </blockquote>
            {signature(lead)}
          </figure>
        ) : null}

        {rest.length ? (
          <ul className="mt-16 grid gap-x-10 gap-y-10 border-t border-[color-mix(in_srgb,currentColor_35%,transparent)] pt-10 md:mt-24 md:grid-cols-3">
            {rest.map((review, index) => (
              <li key={`${review.name}-${index}`}>
                <figure>
                  <blockquote className="max-w-[38ch] text-[1.25rem] font-medium leading-[1.35] tracking-[-0.01em]">
                    &ldquo;{review.quote}&rdquo;
                  </blockquote>
                  {signature(review)}
                </figure>
              </li>
            ))}
          </ul>
        ) : null}

        <SampleNote demo={demo} className="mt-12">
          Sample reviews for the demo. Owners add their own clients&apos; words.
        </SampleNote>
      </div>
    </section>
  );
}
