import { Plus } from "lucide-react";
import { container, h2 } from "./parts";
import styles from "./atelier.module.css";

/**
 * Questions as native disclosure widgets: keyboard and screen-reader support
 * come free, and browsers that support it animate the opening.
 */
export function Faq({ heading, items }: { heading: string; items: { question: string; answer: string }[] }) {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className="bg-[var(--at-paper)] py-20 md:py-28">
      <div className={`${container} grid gap-10 lg:grid-cols-12 lg:gap-12`}>
        <h2 id="faqs-title" className={`${h2} lg:col-span-4`}>
          {heading}
        </h2>
        <div className="border-t border-[var(--at-rule)] lg:col-span-8">
          {items.map((item, index) => (
            <details key={`${item.question}-${index}`} className={`${styles.faq} border-b border-[var(--at-rule)]`}>
              <summary className="flex min-h-16 items-center justify-between gap-6 py-5 text-left font-[family-name:var(--at-heading)] text-[1.25rem] leading-[1.25] [font-stretch:var(--at-heading-stretch)] md:text-[1.5rem]">
                <span>{item.question}</span>
                <Plus
                  className={`${styles.faqIcon} size-5 shrink-0 text-[var(--at-brand-text)]`}
                  strokeWidth={1.75}
                  aria-hidden
                />
              </summary>
              <p className="max-w-[62ch] pb-6 pr-10 text-[1rem] leading-[1.7] text-[color-mix(in_srgb,var(--at-ink)_80%,transparent)]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
