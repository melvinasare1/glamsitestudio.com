import { Button, Panel, TextLink, container } from "./parts";
import styles from "./freshpair.module.css";

/** The last ask: the vamp again, full width, with the other two panels lapped over its corner. */
export function Close({ heading, body, bookHref, ctaLabel, phone, phoneHref }: { heading: string; body: string; bookHref: string; ctaLabel: string; phone: string; phoneHref: string | null }) {
  return (
    <section id="book" aria-labelledby="book-title" className={styles.close}>
      <Panel shape="M100 0 H80 C80 40 74 74 58 100 H100 Z" stitches={["M81.6 0 C81.6 41 75.6 75 60 100"]} fill="var(--collar)" thread="var(--on-collar)" className="hidden md:block" />
      <Panel shape="M100 30 L92.5 35 C89.6 37 90 44 89.4 50 C87.6 70 82 86 74 100 H100 Z" stitches={["M100 33.6 L93.6 37.8 C91.4 39.4 91.4 45 90.8 51 C89 71.4 83.6 87 76 100"]} fill="var(--heel)" thread="var(--on-heel)" className="hidden md:block" />
      <div className={`${container} relative py-24 md:py-32`}>
        <h2 id="book-title" className={`${styles.mold} ${styles.closeTitle}`}>
          {heading}
        </h2>
        {body ? <p className="mt-6 max-w-[42ch] text-[1.1875rem] leading-relaxed">{body}</p> : null}
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          <Button href={bookHref}>{ctaLabel}</Button>
          {phone && phoneHref ? <TextLink href={phoneHref}>Or call {phone}</TextLink> : null}
        </div>
      </div>
    </section>
  );
}
