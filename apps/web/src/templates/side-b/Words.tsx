import { SampleNote, container, h2 } from "./parts";
import styles from "./sideb.module.css";

type Review = { quote: string; name: string; source: string; rating: number | null };

/** Client reviews under a warm wash of light: the first one said out loud, the rest quieter beside it. */
export function Words({ heading, reviews, sample }: { heading: string; reviews: Review[]; sample: boolean }) {
  const [first, ...rest] = reviews.slice(0, 5);
  const byline = (review: Review) =>
    [review.name, review.source, review.rating ? `${review.rating} out of 5 stars` : ""].filter(Boolean).join(", ");
  return (
    <section id="reviews" aria-labelledby="reviews-title" className={`${styles.wash} py-20 md:py-32`}>
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="reviews-title" className={h2}>
            {heading}
          </h2>
          <SampleNote show={sample}>Sample reviews, shown until real ones are added.</SampleNote>
        </div>
        <div className="mt-12 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-x-12">
          <figure className={rest.length ? "lg:col-span-7" : "lg:col-span-10"}>
            <blockquote className={styles.loud}>&ldquo;{first.quote}&rdquo;</blockquote>
            <figcaption className="mt-6 text-[1.0625rem]">{byline(first)}</figcaption>
          </figure>
          {rest.length ? (
            <ul className="grid content-start gap-9 lg:col-span-5 lg:col-start-8 lg:pl-8">
              {rest.map((review, index) => (
                <li key={`${review.name}-${index}`}>
                  <figure>
                    <blockquote className="text-[1.1875rem] leading-[1.55]">&ldquo;{review.quote}&rdquo;</blockquote>
                    <figcaption className="mt-2.5 text-[1rem]">{byline(review)}</figcaption>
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
