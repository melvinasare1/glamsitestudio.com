import { TextLink, container, h2 } from "./parts";
import styles from "./petal.module.css";

/** Questions and answers, on native disclosure widgets. The marker is a leaf that turns over. */
export function Questions({ heading, items, askHref }: { heading: string; items: { question: string; answer: string }[]; askHref: string | null }) {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className="py-20 md:py-28">
      <div className={`${container} grid gap-x-14 gap-y-8 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <h2 id="faqs-title" className={h2}>
            {heading}
          </h2>
          {askHref ? (
            <p className="mt-4">
              <TextLink href={askHref}>Ask us something else</TextLink>
            </p>
          ) : null}
        </div>
        <ul className="lg:col-span-7">
          {items.map((item, index) => (
            <li key={`${item.question}-${index}`} className={styles.rule}>
              <details className={styles.faq}>
                <summary className="flex min-h-16 items-center gap-5 py-4 text-[1.25rem] font-bold leading-snug">
                  <span className="flex-1">{item.question}</span>
                  <svg aria-hidden viewBox="0 0 40 40" className="size-9 shrink-0">
                    <path d="M20 38L9 27L6 17L11 7L20 2L30 8L34 18L30 28Z" fill="var(--pp-leaf)" />
                    <path d="M18.5 38L19 9L21 9L22 38ZM18 22L11 15L12 14ZM22 27L30 19L29 18Z" fill="var(--pp-paper)" />
                  </svg>
                </summary>
                <p className="max-w-[60ch] whitespace-pre-line pb-6 pr-14 text-[1.0938rem] leading-[1.65]">{item.answer}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
