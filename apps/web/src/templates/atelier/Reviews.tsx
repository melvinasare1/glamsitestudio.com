import { SampleNote, container, h2, label } from "./parts";

export type Review = {
  quote: string;
  name: string;
  source: string;
  rating: number | null;
};

function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-0.5 text-[var(--at-brand-text)]">
      {Array.from({ length: rating }, (_, index) => (
        <svg key={index} viewBox="0 0 20 20" className="size-3.5 fill-current" aria-hidden>
          <path d="m10 1.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6Z" />
        </svg>
      ))}
    </span>
  );
}

function Attribution({ review }: { review: Review }) {
  return (
    <footer className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
      <cite className={`${label} not-italic`}>{review.name}</cite>
      {review.source ? <span className={`${label} opacity-60`}>{review.source}</span> : null}
      {review.rating ? <Stars rating={review.rating} /> : null}
    </footer>
  );
}

/**
 * Reviews as an editorial pull-quote spread: the first one set large, the
 * rest in columns beneath it. No cards, no carousel.
 */
export function Reviews({ heading, reviews, demo }: { heading: string; reviews: Review[]; demo: boolean }) {
  const [lead, ...rest] = reviews;
  if (!lead) return null;
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="bg-[var(--at-clay)] py-20 text-[var(--at-on-clay)] md:py-28"
    >
      <div className={container}>
        <h2 id="reviews-title" className={h2}>
          {heading}
        </h2>
        <blockquote className="mt-10 md:mt-14">
          <p className="max-w-[24ch] font-[family-name:var(--at-heading)] text-[clamp(1.75rem,1.1rem+2.4vw,3.25rem)] leading-[1.12] tracking-[-0.01em] [font-stretch:var(--at-heading-stretch)] [text-wrap:pretty]">
            <span aria-hidden className="text-[var(--at-brand-text)]">
              “
            </span>
            {lead.quote}
            <span aria-hidden className="text-[var(--at-brand-text)]">
              ”
            </span>
          </p>
          <Attribution review={lead} />
        </blockquote>

        {rest.length ? (
          <ul className="mt-14 grid gap-x-10 gap-y-10 border-t border-[color-mix(in_srgb,currentColor_20%,transparent)] pt-10 md:mt-20 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((review, index) => (
              <li key={`${review.name}-${index}`}>
                <blockquote>
                  <p className="text-[1.125rem] leading-[1.55]">“{review.quote}”</p>
                  <Attribution review={review} />
                </blockquote>
              </li>
            ))}
          </ul>
        ) : null}
        <SampleNote demo={demo}>Sample reviews for the demo. Owners show their own clients&apos; words.</SampleNote>
      </div>
    </section>
  );
}
