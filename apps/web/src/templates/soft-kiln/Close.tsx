import { Button, GlazeLine, TextLink, container } from "./parts";
import styles from "./kiln.module.css";

/** The last coat: the main glaze again, one line and one button, running down to the bare foot of the page. */
export function Close({
  heading,
  body,
  bookHref,
  ctaLabel,
  phone,
  phoneHref,
}: {
  heading: string;
  body: string;
  bookHref: string;
  ctaLabel: string;
  phone: string;
  phoneHref: string | null;
}) {
  return (
    <section id="book" aria-labelledby="book-title" className={`${styles.main} relative z-10 pb-12 pt-20 md:pb-16 md:pt-28`}>
      <div className={container}>
        <h2 id="book-title" className={`${styles.display} ${styles.closing}`}>
          {heading}
        </h2>
        {body ? <p className="mt-6 max-w-[34rem] text-[1.1875rem] leading-[1.5] lg:text-[1.3125rem]">{body}</p> : null}
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
          <Button href={bookHref} tone="bare">
            {ctaLabel}
          </Button>
          {phone && phoneHref ? <TextLink href={phoneHref}>Or call {phone}</TextLink> : null}
        </div>
      </div>
      <GlazeLine />
    </section>
  );
}
