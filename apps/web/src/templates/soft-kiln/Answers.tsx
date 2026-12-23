import { TextLink, container, quiet } from "./parts";
import styles from "./kiln.module.css";

/** Questions, opened with native disclosure widgets so the keyboard and screen readers work as expected. */
export function Answers({ heading, items, askHref }: { heading: string; items: { question: string; answer: string }[]; askHref: string | null }) {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className={`${styles.clay} ${styles.underGlaze} pb-10 pt-20 md:pt-28`}>
      <div className={`${container} grid gap-x-14 gap-y-10 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <h2 id="faqs-title" className={`${styles.display} ${styles.h2}`}>
            {heading}
          </h2>
          {askHref ? (
            <TextLink href={askHref} className="mt-4">
              Ask us something else
            </TextLink>
          ) : null}
        </div>
        <div className="lg:col-span-7">
          {items.map((item, index) => (
            <details key={`${item.question}-${index}`} className={`${styles.faq} border-b ${styles.rule}`}>
              <summary className="flex min-h-[4.5rem] items-center justify-between gap-6 py-4">
                <span className={`${styles.display} text-[1.3125rem] leading-[1.25]`}>{item.question}</span>
                <span aria-hidden className={styles.faqMark} />
              </summary>
              <p className={`max-w-[40rem] whitespace-pre-line pb-7 pr-10 text-[1.0625rem] leading-[1.65] ${quiet}`}>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
