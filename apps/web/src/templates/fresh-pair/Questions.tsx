import { TextLink, container, h2, quiet } from "./parts";
import styles from "./freshpair.module.css";

/** Native disclosure rows; the marker is an eyelet that fills when open. */
export function Questions({ heading, items, askHref }: { heading: string; items: { question: string; answer: string }[]; askHref: string | null }) {
  return (
    <section id="questions" aria-labelledby="questions-title" className="py-20 md:py-28">
      <div className={`${container} grid gap-x-14 gap-y-10 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <h2 id="questions-title" className={h2}>
            {heading}
          </h2>
          {askHref ? (
            <p className="mt-5">
              <TextLink href={askHref}>Ask something else</TextLink>
            </p>
          ) : null}
        </div>
        <div className="lg:col-span-7">
          {items.map((item) => (
            <details key={item.question} className={styles.question}>
              <summary>
                <span aria-hidden className={styles.eyelet} />
                {item.question}
              </summary>
              <p className={`max-w-[60ch] whitespace-pre-line pb-6 pl-10 text-[1.0625rem] leading-[1.65] ${quiet}`}>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
