import { Button, Rhythm, TextLink, container, widestWord } from "./parts";
import styles from "./sideb.module.css";

/**
 * The close: house curtain, one follow spot, one thing to do. When the salon
 * doesn't book online, calling takes the button's place.
 */
export function Curtain({
  heading,
  body,
  bookHref,
  ctaLabel,
  onlineBooking,
  phone,
  phoneHref,
  whatsappHref,
}: {
  heading: string;
  body: string;
  bookHref: string;
  ctaLabel: string;
  onlineBooking: boolean;
  phone: string;
  phoneHref: string | null;
  whatsappHref: string | null;
}) {
  return (
    <section id="book" aria-labelledby="book-title" className={`${styles.curtain} ${styles.close}`}>
      <div className={`${container} relative py-28 text-center md:py-44`}>
        <h2 id="book-title" className={`${styles.display} ${styles.closeTitle} mx-auto`} style={{ "--widest": widestWord(heading) } as React.CSSProperties}>
          <Rhythm>{heading}</Rhythm>
        </h2>
        {body ? <p className="mx-auto mt-7 max-w-[34rem] text-[1.1875rem] leading-[1.55]">{body}</p> : null}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {onlineBooking ? (
            <Button href={bookHref}>{ctaLabel}</Button>
          ) : phone && phoneHref ? (
            <Button href={phoneHref}>Call {phone}</Button>
          ) : (
            <Button href={bookHref}>Get in touch</Button>
          )}
          {whatsappHref ? <TextLink href={whatsappHref}>Message us on WhatsApp</TextLink> : null}
        </div>
      </div>
    </section>
  );
}
