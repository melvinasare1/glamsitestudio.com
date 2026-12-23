import { TextLink, container, h2, quiet, rule } from "./parts";
import styles from "./sideb.module.css";

/** Questions as native disclosures, so keyboard and screen-reader support come free. */
export function Questions({ heading, items, askHref }: { heading: string; items: { question: string; answer: string }[]; askHref: string | null }) {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className={`${styles.paper} py-20 md:py-32`}>
      <div className={`${container} grid gap-10 lg:grid-cols-12 lg:gap-x-12`}>
        <div className="lg:col-span-5">
          <h2 id="faqs-title" className={h2}>
            {heading}
          </h2>
          {askHref ? (
            <TextLink href={askHref} className="mt-4">
              Ask us something else
            </TextLink>
          ) : null}
        </div>
        <ul className={`border-t lg:col-span-7 ${rule}`}>
          {items.map((item, index) => (
            <li key={`${item.question}-${index}`} className={`border-b ${rule}`}>
              <details className={styles.faq}>
                <summary>
                  <span>{item.question}</span>
                  <span aria-hidden className={styles.toggle} />
                </summary>
                <p className={`max-w-[60ch] whitespace-pre-line pb-7 pr-16 text-[1.0625rem] leading-[1.7] ${quiet}`}>{item.answer}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
