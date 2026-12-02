import { Plus } from "lucide-react";
import { container, h2, quiet } from "./parts";
import styles from "./exhibit.module.css";

/**
 * Visitor information: questions as native disclosure widgets, so keyboard
 * and screen-reader support come free. The heading stays put beside them on
 * wide screens.
 */
export function Faq({ heading, items }: { heading: string; items: { question: string; answer: string }[] }) {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className="bg-[var(--ex-wall)] py-20 md:py-28">
      <div className={`${container} grid gap-10 lg:grid-cols-12 lg:gap-x-6`}>
        <div className="lg:col-span-5">
          <h2 id="faqs-title" className={`${h2} lg:sticky lg:top-[calc(var(--header)+2rem)]`}>
            {heading}
          </h2>
        </div>
        <div className="border-t border-[var(--ex-ink)] lg:col-span-7">
          {items.map((item, index) => (
            <details key={`${item.question}-${index}`} className={`${styles.faq} border-b border-[var(--ex-rule)]`}>
              <summary className="grid min-h-16 grid-cols-[1fr_auto] items-baseline gap-x-6 py-5 text-left">
                <span className="text-[1.1875rem] font-semibold leading-snug tracking-[-0.01em] md:text-[1.3125rem]">
                  {item.question}
                </span>
                <Plus className={`${styles.faqIcon} size-5 shrink-0 translate-y-1`} strokeWidth={1.75} aria-hidden />
              </summary>
              <p className={`max-w-[60ch] pb-6 pr-8 text-[1.0313rem] leading-[1.7] ${quiet}`}>
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
