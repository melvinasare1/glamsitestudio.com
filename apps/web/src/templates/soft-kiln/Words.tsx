import { GlazeLine, SampleNote, container } from "./parts";
import styles from "./kiln.module.css";

export type Review = { quote: string; name: string; source: string; rating: number | null };

/** Client words on the second glaze: the first one large, the rest beside each other below. */
export function Words({ heading, reviews, demo }: { heading: string; reviews: Review[]; demo: boolean }) {
  const [first, ...rest] = reviews;
  return (
    <section id="reviews" aria-labelledby="reviews-title" className={`${styles.second} relative z-10 pb-10 pt-20 md:pb-14 md:pt-28`}>
      <div className={container}>
        <h2 id="reviews-title" className="text-[1.1875rem] font-semibold">
          {heading}
        </h2>
        <figure className="mt-6 max-w-[62rem]">
          <blockquote className={`${styles.display} ${styles.quote}`}>
            <p>{first.quote}</p>
          </blockquote>
          <Credit review={first} />
        </figure>
        {rest.length ? (
          <ul className="mt-14 grid gap-x-14 gap-y-10 md:grid-cols-2 lg:mt-20">
            {rest.map((review, index) => (
              <li key={`${review.name}-${index}`}>
                <figure>
                  <blockquote className="max-w-[32rem] text-[1.25rem] font-medium leading-[1.5]">
                    <p>{review.quote}</p>
                  </blockquote>
                  <Credit review={review} />
                </figure>
              </li>
            ))}
          </ul>
        ) : null}
        <SampleNote demo={demo} className="mt-10">
          Sample reviews, written for this preview.
        </SampleNote>
      </div>
      <GlazeLine />
    </section>
  );
}

function Credit({ review }: { review: Review }) {
  return (
    <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-4">
      {review.name ? <span className="font-semibold">{review.name}</span> : null}
      {review.source ? <span>{review.source}</span> : null}
      {review.rating ? (
        <span>
          <span aria-hidden>{"★".repeat(review.rating)}</span>
          <span className="sr-only">{review.rating} out of 5 stars</span>
        </span>
      ) : null}
    </figcaption>
  );
}
