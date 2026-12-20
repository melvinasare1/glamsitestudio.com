import { Plus } from "lucide-react";
import { DepartmentHead, TextLink, container, type Department } from "./parts";
import styles from "./ca.module.css";

/**
 * FAQs as a printed Q&A on the accent tint plate. Native disclosure
 * widgets, so keyboard and screen-reader support come free; each question
 * opens to its answer, set after a large "A".
 */
export function Qa({
  department,
  heading,
  items,
  askHref,
}: {
  department: Department;
  heading: string;
  items: { question: string; answer: string }[];
  askHref: string | null;
}) {
  return (
    <section
      id={department.id}
      aria-labelledby="qa-title"
      className={`${styles.qa} py-16 md:py-28`}
      style={{ "--ca-spot-text": "var(--ca-on-sky)" } as React.CSSProperties}
    >
      <div className={`${container} grid gap-x-12 gap-y-10 lg:grid-cols-12`}>
        <div className="lg:col-span-4">
          <DepartmentHead department={department.department} number={department.number} title={heading} titleId="qa-title">
            {askHref ? (
              <p className={`${styles.text} mt-5 text-[1.125rem]`}>
                Still wondering? <TextLink href={askHref}>Ask us directly</TextLink>
              </p>
            ) : null}
          </DepartmentHead>
        </div>

        <div className="border-b-2 border-current lg:col-span-8 lg:pt-8">
          {items.map((item, index) => (
            <details key={`${item.question}-${index}`} className={`${styles.faq} border-t-2 border-current`}>
              <summary className="grid min-h-[4.5rem] grid-cols-[2.25rem_1fr_auto] items-center gap-x-3 py-4">
                <span aria-hidden className={`${styles.q} text-[2rem] leading-none`}>
                  Q
                </span>
                <span className={`${styles.display} text-[1.5rem] !font-bold leading-[1.1] md:text-[1.75rem]`}>{item.question}</span>
                <Plus aria-hidden className={`${styles.faqMark} size-6`} strokeWidth={2.25} />
              </summary>
              <div className="grid grid-cols-[2.25rem_1fr] gap-x-3 pb-6 pr-10">
                <span aria-hidden className={`${styles.q} text-[2rem] leading-none opacity-60`}>
                  A
                </span>
                <p className={`${styles.text} max-w-[62ch] text-[1.125rem] leading-[1.6]`}>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
