import { Bloom, CutEdge, Sprig } from "./Print";
import { INK } from "./look";
import { SampleNote, container, h2 } from "./parts";
import styles from "./petal.module.css";

export type Review = { quote: string; name: string; source: string; rating: number | null };

/** Stars, as small flowers. */
function Rating({ value }: { value: number }) {
  return (
    <p role="img" aria-label={`${value} out of 5 stars`} className="mb-4 flex gap-1">
      {Array.from({ length: 5 }, (_, index) => (
        <Bloom key={index} name="daisy" className={`size-7 ${index < value ? "" : "opacity-25"}`} />
      ))}
    </p>
  );
}

/** Client words on the inked block itself: ink ground, letters cut out of it. */
export function Reviews({ heading, reviews, sample }: { heading: string; reviews: Review[]; sample: boolean }) {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className={`${styles.ground} ${styles.inkSection} relative py-20 md:py-28`}>
      <CutEdge color={INK} />
      <Sprig className={styles.reviewSprig} />
      <div className={`${container} relative`}>
        <h2 id="reviews-title" className={h2}>
          {heading}
        </h2>
        <ul className={`mt-10 grid gap-x-14 gap-y-12 md:mt-14 ${reviews.length > 1 ? "md:grid-cols-2 lg:w-[72%]" : "max-w-[46rem]"}`}>
          {reviews.map((review, index) => (
            <li key={`${review.name}-${index}`} className={index === 0 && reviews.length !== 2 ? "md:col-span-2" : ""}>
              <figure>
                {review.rating ? <Rating value={review.rating} /> : null}
                <blockquote className={index === 0 ? "max-w-[26em] text-[clamp(1.5rem,1.2rem+1.5vw,2.25rem)] font-semibold leading-[1.3]" : "text-[1.25rem] font-medium leading-[1.5]"}>
                  <p>{review.quote}</p>
                </blockquote>
                {review.name || review.source ? (
                  <figcaption className="mt-4 text-[1.0625rem]">{[review.name, review.source].filter(Boolean).join(", ")}</figcaption>
                ) : null}
              </figure>
            </li>
          ))}
        </ul>
        <SampleNote show={sample} className="mt-10">
          Sample reviews, shown until the owner adds real ones.
        </SampleNote>
      </div>
    </section>
  );
}
