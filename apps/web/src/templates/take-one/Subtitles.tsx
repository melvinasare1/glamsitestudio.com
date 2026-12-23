import { SampleNote, Slug, container, h2 } from "./parts";
import styles from "./takeone.module.css";

export type Review = { quote: string; name: string; source: string; rating: number | null };

/**
 * Client words as subtitled stills: dark widescreen frames lit by one soft
 * lamp, with the line at the bottom of the shot. No faces, so nobody in a
 * photo is mistaken for the person who said it.
 */
export function Subtitles({ heading, reviews, demo }: { heading: string; reviews: Review[]; demo: boolean }) {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className={`${styles.paper} py-20 md:py-28`}>
      <div className={container}>
        <Slug>Int. The chair — Later</Slug>
        <h2 id="reviews-title" className={`${h2} mt-4`}>
          {heading}
        </h2>
        <SampleNote demo={demo} className="mt-4">
          Sample reviews for the demo, not from real clients.
        </SampleNote>
        <ul className={styles.stills} data-odd={reviews.length % 2 === 1}>
          {reviews.map((review, index) => (
            <li key={index}>
              <figure className={`${styles.still} ${styles.grain}`}>
                <blockquote className={styles.subtitle}>
                  <p>{review.quote}</p>
                </blockquote>
                {review.name || review.source || review.rating ? (
                  <figcaption className="mt-4 text-[0.9375rem] text-[var(--to-set)] opacity-80">
                    {[review.name, review.source, review.rating ? `${review.rating} out of 5` : ""].filter(Boolean).join(" · ")}
                  </figcaption>
                ) : null}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
