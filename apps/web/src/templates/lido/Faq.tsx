import { Plus } from "lucide-react";
import { TextLink, container, h2, quiet } from "./parts";
import styles from "./lido.module.css";

/**
 * Good-to-know answers on cream, as native disclosure widgets so keyboard
 * and screen-reader support come free. A thin plus turns to a cross when a
 * question opens.
 */
export function Faq({
  heading,
  items,
  askHref,
}: {
  heading: string;
  items: { question: string; answer: string }[];
  askHref: string | null;
}) {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className="py-20 md:py-32">
      <div className={`${container} grid gap-10 lg:grid-cols-12 lg:gap-x-10`}>
        <div className="lg:col-span-4">
          <h2 id="faqs-title" className={h2}>
            {heading}
          </h2>
          {askHref ? (
            <p className={`mt-5 text-[1.0625rem] leading-relaxed ${quiet}`}>
              Can&apos;t see your question?{" "}
              <TextLink href={askHref} className="!min-h-0">
                Message us
              </TextLink>
            </p>
          ) : null}
        </div>
        <div className="border-b border-[color-mix(in_srgb,currentColor_14%,transparent)] lg:col-span-8">
          {items.map((item, index) => (
            <details
              key={`${item.question}-${index}`}
              className={`${styles.faq} border-t border-[color-mix(in_srgb,currentColor_14%,transparent)]`}
            >
              <summary className="grid min-h-[4.5rem] grid-cols-[1fr_auto] items-center gap-x-5 py-4">
                <span className="text-[1.125rem] font-semibold leading-snug sm:text-[1.1875rem]">{item.question}</span>
                <Plus aria-hidden className={`${styles.faqMark} size-5`} strokeWidth={1.75} />
              </summary>
              <p className={`${styles.faqAnswer} max-w-[62ch] pb-6 pr-12 text-[1.0625rem] leading-[1.75] ${quiet}`}>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
