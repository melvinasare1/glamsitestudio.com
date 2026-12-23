import { Arrow, Button, TextLink, container } from "./parts";
import styles from "./platform.module.css";

/** The last sign on the way out: one direction, one button. */
export function Close({ heading, body, bookHref, ctaLabel, phone, phoneHref }: { heading: string; body: string; bookHref: string; ctaLabel: string; phone: string; phoneHref: string | null }) {
  return (
    <section id="book" aria-labelledby="book-title" className="overflow-x-clip bg-[var(--p8-signal)] text-[var(--p8-on-signal)]">
      <div className={`${container} grid items-center gap-x-12 gap-y-6 py-16 md:py-24 lg:grid-cols-12`}>
        <div className="lg:col-span-8">
          <h2 id="book-title" className={`${styles.sign} ${styles.closing}`}>
            {heading}
          </h2>
          {body ? <p className="mt-5 max-w-[34rem] text-[1.1875rem] leading-[1.5]">{body}</p> : null}
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
            <Button href={bookHref} tone="ink">
              {ctaLabel}
            </Button>
            {phone && phoneHref ? <TextLink href={phoneHref}>Or call {phone}</TextLink> : null}
          </div>
        </div>
        <Arrow className={styles.closeArrow} />
      </div>
    </section>
  );
}
