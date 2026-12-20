import { DepartmentHead, SampleNote, container, quiet, type Department } from "./parts";
import styles from "./ca.module.css";

/**
 * Client reviews as the letters page: the first set large across the
 * measure, the rest in newspaper columns, each signed off with the name,
 * where it was left and its stars (only when the client gave them).
 */
export function Letters({
  department,
  heading,
  reviews,
  demo,
}: {
  department: Department;
  heading: string;
  reviews: { quote: string; name: string; source: string; rating: number | null }[];
  demo: boolean;
}) {
  const [lead, ...rest] = reviews;
  const signOff = (review: (typeof reviews)[number]) => (
    <footer className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      {review.name ? <cite className={`${styles.kicker} not-italic`}>{review.name}</cite> : null}
      {review.source ? <span className={`${styles.text} text-[0.9375rem] italic ${quiet}`}>via {review.source}</span> : null}
      {review.rating ? (
        <span className="text-[var(--ca-spot-text)]">
          <span aria-hidden>{"★".repeat(review.rating)}</span>
          <span className="sr-only">{review.rating} out of 5 stars</span>
        </span>
      ) : null}
    </footer>
  );

  return (
    <section id={department.id} aria-labelledby="letters-title" className={`${styles.dots} border-t border-[var(--ca-ink)] py-16 md:py-28`}>
      <div className={container}>
        <DepartmentHead department={department.department} number={department.number} title={heading} titleId="letters-title">
          <SampleNote demo={demo} className="mt-4">
            Sample reviews, written for the demo
          </SampleNote>
        </DepartmentHead>

        {lead ? (
          <blockquote className="mt-10 md:mt-14">
            <p className={`${styles.pull} max-w-[30ch] text-[clamp(1.875rem,1.3rem+2.2vw,3.25rem)]`}>
              <span aria-hidden className={`${styles.pullMark} ${styles.display} mr-1 !font-black`}>
                &ldquo;
              </span>
              {lead.quote}
            </p>
            {signOff(lead)}
          </blockquote>
        ) : null}

        {rest.length ? (
          <div className="mt-12 gap-10 border-t-2 border-[var(--ca-ink)] pt-8 sm:columns-2 lg:columns-3">
            {rest.map((review, index) => (
              <blockquote key={`${review.name}-${index}`} className={`mb-10 break-inside-avoid border-b ${styles.rule} pb-8`}>
                <p className={`${styles.text} text-[1.25rem] leading-[1.5]`}>{review.quote}</p>
                {signOff(review)}
              </blockquote>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
