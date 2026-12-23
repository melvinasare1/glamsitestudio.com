import { SampleNote, container, h2, quiet } from "./parts";
import styles from "./platform.module.css";

export type Review = { quote: string; name: string; source: string; rating: number | null };

/** Client words, first one large. */
export function Reviews({ heading, reviews, demo }: { heading: string; reviews: Review[]; demo: boolean }) {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-[var(--p8-concrete)] py-16 md:py-24">
      <div className={container}>
        <h2 id="reviews-title" className={h2}>
          {heading}
        </h2>
        <SampleNote demo={demo} className="mt-3">
          Sample reviews, written for this demo.
        </SampleNote>
        <ul className={`${styles.reviews} mt-10 md:mt-14`}>
          {reviews.map((review, index) => (
            <li key={index}>
              <figure>
                <blockquote className={styles.quote}>“{review.quote}”</blockquote>
                <figcaption className="mt-4">
                  <span className="font-extrabold">{review.name || "Client"}</span>
                  {review.source || review.rating ? (
                    <span className={quiet}>
                      {review.rating ? `, ${review.rating} out of 5` : ""}
                      {review.source ? `${review.rating ? " on" : ","} ${review.source}` : ""}
                    </span>
                  ) : null}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
