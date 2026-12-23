import { Slug, TextLink, container, h2, quiet } from "./parts";
import styles from "./takeone.module.css";

/** Questions as dialogue: the question runs wide, the answer is set in like a line in a script. Native disclosure widgets. */
export function Questions({ heading, items, askHref }: { heading: string; items: { question: string; answer: string }[]; askHref: string | null }) {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className={`${styles.set} py-20 md:py-28`}>
      <div className={container}>
        <Slug>Int. The chair — Before the cut</Slug>
        <h2 id="faqs-title" className={`${h2} mt-4`}>
          {heading}
        </h2>
        <ul className="mt-10 md:mt-14">
          {items.map((item, index) => (
            <li key={`${item.question}-${index}`} className={styles.rule}>
              <details className={styles.faq}>
                <summary>
                  <span className="text-[1.25rem] font-semibold leading-snug md:text-[1.5rem]">{item.question}</span>
                  <span aria-hidden className={styles.faqMark} />
                </summary>
                <p className={`max-w-[60ch] whitespace-pre-line pb-8 pr-8 text-[1.0625rem] leading-[1.7] md:ml-[25%] md:text-[1.125rem] ${quiet}`}>{item.answer}</p>
              </details>
            </li>
          ))}
        </ul>
        {askHref ? (
          <p className="mt-8 text-[1.0625rem]">
            Something else? <TextLink href={askHref}>Send us a message</TextLink>
          </p>
        ) : null}
      </div>
    </section>
  );
}
