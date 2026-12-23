import { Plus } from "lucide-react";
import { TextLink, container, h2 } from "./parts";
import styles from "./study.module.css";

/** Questions and upkeep, on a full field of lime. Native disclosure widgets, so keyboard and screen readers just work. */
export function Answers({ heading, items, askHref }: { heading: string; items: { question: string; answer: string }[]; askHref: string | null }) {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className="bg-[var(--cs-lime)] py-20 text-[var(--cs-ink)] lg:py-28">
      <div className={`${container} grid gap-10 lg:grid-cols-12 lg:gap-x-10`}>
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header)+3rem)]">
            <h2 id="faqs-title" className={h2}>
              {heading}
            </h2>
            {askHref ? (
              <p className="mt-4 text-[1.0625rem]">
                Something else on your mind? <TextLink href={askHref}>Ask us</TextLink>
              </p>
            ) : null}
          </div>
        </div>
        <ul className="lg:col-span-7">
          {items.map((item, index) => (
            <li key={`${item.question}-${index}`} className={styles.row}>
              <details className={styles.faq}>
                <summary className="flex min-h-[4.5rem] items-center justify-between gap-6 py-4">
                  <span className="text-[1.1875rem] font-semibold leading-snug lg:text-[1.375rem]">{item.question}</span>
                  <Plus aria-hidden className={`${styles.faqMark} size-6 shrink-0`} strokeWidth={2} />
                </summary>
                <p className="max-w-[58ch] whitespace-pre-line pb-7 pr-10 text-[1.0938rem] leading-[1.65]">{item.answer}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
