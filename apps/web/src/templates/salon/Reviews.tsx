import { Star } from "lucide-react";
import { Rail } from "./Rail";
import { SampleNote, h2, muted } from "./parts";
import styles from "./salon.module.css";

export type Review = { quote: string; name: string; source: string; rating: number | null };

/** Clients' words in one dark room, set as large as their length allows. */
export function Reviews({ heading, reviews, sample }: { heading: string; reviews: Review[]; sample: boolean }) {
  const width = reviews.length === 1 ? "w-full" : reviews.length === 2 ? "w-[86%] sm:w-1/2" : "w-[86%] sm:w-[60%] lg:w-1/3";
  return (
    <section id="reviews" aria-labelledby="reviews-title" className={`${styles.section} ${styles.band}`}>
      <Rail
        label="Client reviews"
        header={
          <>
            <h2 id="reviews-title" className={h2}>
              {heading}
            </h2>
            <SampleNote show={sample} className="mt-3">
              Sample reviews, not from real clients.
            </SampleNote>
          </>
        }
      >
        {reviews.map((item, index) => (
          <li
            key={index}
            className={`${width} flex shrink-0 snap-start flex-col justify-between gap-10 border-[var(--sl-band-line)] px-5 py-8 md:px-8 lg:px-10 lg:py-12 ${
              index ? "border-l" : ""
            }`}
          >
            <blockquote>
              {item.rating ? (
                <p className="mb-5 flex gap-1" role="img" aria-label={`Rated ${item.rating} out of 5`}>
                  {Array.from({ length: item.rating }, (_, star) => (
                    <Star key={star} className="size-4 fill-current" aria-hidden />
                  ))}
                </p>
              ) : null}
              <p
                className={
                  item.quote.length > 220
                    ? "max-w-[60ch] text-[1.0625rem] leading-relaxed"
                    : `${styles.title} max-w-[24ch] !leading-[1.2] ${
                        item.quote.length > 110 ? "!max-w-[38ch] text-[1.375rem]" : "text-[clamp(1.5rem,1.2rem+1vw,2.125rem)]"
                      }`
                }
              >
                &ldquo;{item.quote}&rdquo;
              </p>
            </blockquote>
            {item.name || item.source ? (
              <p>
                {item.name ? <span className="block font-semibold">{item.name}</span> : null}
                {item.source ? <span className={muted}>{item.source}</span> : null}
              </p>
            ) : null}
          </li>
        ))}
      </Rail>
    </section>
  );
}
