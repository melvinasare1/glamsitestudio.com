import { Button, TextLink, container } from "./parts";
import styles from "./ca.module.css";

/**
 * The back page: the whole spread in the spot colour, the booking line set
 * huge in headline ink, then the Book button (or a call button when the
 * salon doesn't take bookings online).
 */
export function BackPage({
  heading,
  body,
  bookHref,
  ctaLabel,
  onlineBooking,
  phone,
  phoneHref,
  whatsappHref,
  footnote,
  buttonTone,
}: {
  heading: string;
  body: string;
  bookHref: string;
  ctaLabel: string;
  onlineBooking: boolean;
  phone: string;
  phoneHref: string | null;
  whatsappHref: string | null;
  footnote: string;
  /** Ink on a light spot colour, paper on a dark one. */
  buttonTone: "ink" | "paper";
}) {
  return (
    <section
      id="book"
      aria-labelledby="book-title"
      className={`${styles.back} ${styles.dots}`}
      style={{ "--ca-spot-text": "currentColor" } as React.CSSProperties}
    >
      <div className={`${container} py-16 md:py-28`}>
        <div className="flex items-baseline justify-between gap-6 pb-2">
          <p className={styles.kicker}>Back page</p>
          {footnote ? <p className={`${styles.kicker} hidden sm:block`}>{footnote}</p> : null}
        </div>
        <div aria-hidden className={styles.doubleRule} />
        <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-end">
          <h2 id="book-title" className={`${styles.display} ${styles.upper} text-[clamp(3.5rem,1.6rem+8vw,10rem)] !font-black !leading-[0.85] lg:col-span-8`}>
            {heading}
          </h2>
          <div className="lg:col-span-4 lg:pb-3">
            {body ? <p className={`${styles.text} max-w-[40ch] text-[1.25rem] leading-[1.5]`}>{body}</p> : null}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              {onlineBooking ? (
                <Button href={bookHref} tone={buttonTone}>
                  {ctaLabel}
                </Button>
              ) : null}
              {phone && phoneHref ? (
                onlineBooking ? (
                  <TextLink href={phoneHref}>Or call {phone}</TextLink>
                ) : (
                  <Button href={phoneHref} tone={buttonTone}>
                    Call {phone}
                  </Button>
                )
              ) : null}
            </div>
            {whatsappHref ? (
              <TextLink href={whatsappHref} className="mt-1">
                Message us on WhatsApp
              </TextLink>
            ) : null}
            {footnote ? <p className={`${styles.kicker} mt-6 sm:hidden`}>{footnote}</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
