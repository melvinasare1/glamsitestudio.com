import { SampleNote, container, h2 } from "./parts";
import styles from "./lido.module.css";

type Review = { quote: string; name: string; source: string };

/**
 * Client words on the butter glaze: one said large in the serif, the rest
 * in plain text beside it (beneath it on smaller screens), each simply
 * signed. No cards, no stars.
 */
export function Words({ heading, reviews, demo }: { heading: string; reviews: Review[]; demo: boolean }) {
  const [first, ...rest] = reviews;
  const sign = (review: Review) => (
    <p className="mt-4 text-[0.9375rem]">
      <span className="font-semibold">{review.name}</span>
      {review.source ? <span className="opacity-70"> · {review.source}</span> : null}
    </p>
  );

  return (
    <section id="reviews" aria-labelledby="reviews-title" className={`${styles.grain} bg-[var(--lido-butter)] py-20 text-[var(--lido-on-butter)] md:py-32`}>
      <div className={container}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 id="reviews-title" className={`${styles.serif} text-[1.5rem]`}>
            {heading}
          </h2>
          <SampleNote demo={demo}>Sample reviews for the demo. Owners add their own.</SampleNote>
        </div>

        <div className="mt-10 grid gap-14 border-t border-[color-mix(in_srgb,currentColor_20%,transparent)] pt-10 md:mt-14 md:pt-14 lg:grid-cols-12 lg:gap-x-10">
        {first ? (
          <figure className="lg:col-span-7">
            <blockquote className={`${styles.serif} max-w-[24ch] text-[clamp(1.75rem,1.25rem+1.9vw,3rem)] !leading-[1.2]`}>&ldquo;{first.quote}&rdquo;</blockquote>
            <figcaption>{sign(first)}</figcaption>
          </figure>
        ) : null}

        {rest.length ? (
          <ul className="grid gap-8 md:grid-cols-3 md:gap-10 lg:col-span-4 lg:col-start-9 lg:grid-cols-1 lg:gap-0">
            {rest.map((review, index) => (
              <li
                key={`${review.name}-${index}`}
                className="border-t border-[color-mix(in_srgb,currentColor_20%,transparent)] pt-6 lg:border-t-0 lg:pb-7 lg:pt-0 lg:[&+li]:border-t lg:[&+li]:pt-7"
              >
                <figure>
                  <blockquote className="max-w-[38ch] text-[1.125rem] leading-[1.6]">&ldquo;{review.quote}&rdquo;</blockquote>
                  <figcaption>{sign(review)}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        ) : null}
        </div>
      </div>
    </section>
  );
}
