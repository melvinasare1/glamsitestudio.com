import { Plus } from "lucide-react";
import { Kicker, TextLink, container, h2, quiet } from "./parts";
import styles from "./sundown.module.css";

/**
 * Frequently asked questions as the pool's rules board: each one numbered on
 * a navy disc, opened with native disclosure widgets so keyboard and
 * screen-reader support come free.
 */
export function Rules({ heading, items, askHref }: { heading: string; items: { question: string; answer: string }[]; askHref: string | null }) {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className="py-20 md:py-28">
      <div className={`${container} grid gap-10 lg:grid-cols-12 lg:gap-x-12`}>
        <div className="lg:col-span-4">
          <Kicker className="bg-[var(--sc-pool)] text-[var(--sc-on-pool)]">Questions</Kicker>
          <h2 id="faqs-title" className={`${h2} mt-5`}>
            {heading}
          </h2>
          {askHref ? (
            <p className={`mt-5 text-[1.0625rem] leading-relaxed ${quiet}`}>
              Can&apos;t see your question?{" "}
              <TextLink href={askHref} className="!min-h-0">
                Send us a note
              </TextLink>
            </p>
          ) : null}
        </div>
        <ol className="overflow-hidden rounded-[1.25rem] border-2 border-[var(--sc-navy)] lg:col-span-8">
          {items.map((item, index) => (
            <li key={`${item.question}-${index}`} className="border-b-2 border-[var(--sc-navy)] last:border-b-0">
              <details className={styles.faq}>
                <summary className="grid min-h-[4.5rem] grid-cols-[auto_1fr_auto] items-center gap-x-4 px-4 py-4 sm:px-6">
                  <span aria-hidden className={`${styles.sign} flex size-10 items-center justify-center rounded-full bg-[var(--sc-navy)] text-[1rem] text-[var(--sc-chalk)]`}>
                    {index + 1}
                  </span>
                  <span className="text-[1.125rem] font-bold leading-snug sm:text-[1.1875rem]">{item.question}</span>
                  <Plus aria-hidden className={`${styles.faqMark} size-6`} strokeWidth={2.5} />
                </summary>
                <p className={`max-w-[62ch] whitespace-pre-line px-4 pb-6 pl-[4.5rem] pr-12 text-[1.0625rem] leading-[1.7] sm:pl-[5.25rem] ${quiet}`}>{item.answer}</p>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
