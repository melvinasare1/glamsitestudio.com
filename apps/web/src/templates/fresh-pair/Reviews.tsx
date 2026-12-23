import { SampleNote, container, h2 } from "./parts";
import styles from "./freshpair.module.css";

export type Review = { quote: string; name: string; source: string; rating: number | null };

/** Client words on the collar panel, split by seams rather than set in cards. */
export function Reviews({ heading, reviews, sample }: { heading: string; reviews: Review[]; sample: boolean }) {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className={`${styles.collar} py-20 md:py-28`}>
      <div className={container}>
        <h2 id="reviews-title" className={h2}>
          {heading}
        </h2>
        <SampleNote show={sample} className="mt-4">
          Sample reviews for the demo, not real clients.
        </SampleNote>
        <ul className={`${styles.seams} mt-10 md:mt-14`} data-count={Math.min(reviews.length, 3)}>
          {reviews.map((review, index) => (
            <li key={index}>
              <figure className="flex h-full flex-col">
                {review.rating ? (
                  <p className="mb-3 text-[1.0625rem] tracking-[0.12em]">
                    <span aria-hidden>{"★".repeat(review.rating)}</span>
                    <span className="sr-only">{review.rating} out of 5 stars</span>
                  </p>
                ) : null}
                <blockquote className="text-[1.25rem] font-semibold leading-[1.45]">“{review.quote}”</blockquote>
                {review.name || review.source ? (
                  <figcaption className="mt-5">{[review.name, review.source].filter(Boolean).join(", ")}</figcaption>
                ) : null}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
