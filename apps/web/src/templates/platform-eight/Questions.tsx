import { Arrow, TextLink, container, h2 } from "./parts";
import styles from "./platform.module.css";

/** FAQs. The arrow points right when closed and down to the answer when open. */
export function Questions({ heading, items, askHref }: { heading: string; items: { question: string; answer: string }[]; askHref: string | null }) {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className="bg-[var(--p8-enamel)] py-16 md:py-24">
      <div className={`${container} grid gap-x-12 gap-y-8 lg:grid-cols-12`}>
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
        <div className="border-t-4 border-[var(--p8-ink)] lg:col-span-7">
          {items.map((item) => (
            <details key={item.question} className={styles.faq}>
              <summary>
                <span>{item.question}</span>
                <Arrow className={styles.faqArrow} />
              </summary>
              <p className="max-w-[60ch] whitespace-pre-line pb-6 pr-10 text-[1.0625rem] leading-[1.65]">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
