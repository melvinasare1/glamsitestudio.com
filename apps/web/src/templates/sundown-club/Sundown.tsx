import { Button, TextLink, container } from "./parts";
import styles from "./sundown.module.css";

/**
 * The close: the sun going down. A big sun-yellow disc sinks into navy
 * horizon stripes on a persimmon sky, with the last call to book set above
 * it. When the studio doesn't book online, the call and WhatsApp links take
 * the button's place.
 */
export function Sundown({
  heading,
  body,
  bookHref,
  ctaLabel,
  onlineBooking,
  phone,
  phoneHref,
  whatsappHref,
  footnote,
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
}) {
  return (
    <section id="book" aria-labelledby="book-title" className="relative overflow-hidden border-t-2 border-[var(--sc-navy)] bg-[var(--sc-persimmon)] text-[var(--sc-on-persimmon)]">
      <div className={`${container} relative z-10 pb-[15rem] pt-20 text-center md:pb-[19rem] md:pt-28`}>
        <h2 id="book-title" className={`${styles.sign} mx-auto max-w-[14ch] text-[clamp(2.75rem,1.4rem+5.6vw,6.5rem)] !leading-[0.92]`}>
          {heading}
        </h2>
        {body ? <p className="mx-auto mt-6 max-w-[38rem] text-[1.1875rem] font-medium leading-[1.55]">{body}</p> : null}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {onlineBooking ? (
            <Button href={bookHref} tone="sun">
              {ctaLabel}
            </Button>
          ) : phone && phoneHref ? (
            <Button href={phoneHref} tone="sun">
              Call {phone}
            </Button>
          ) : (
            <Button href={bookHref} tone="sun">
              Get in touch
            </Button>
          )}
          {whatsappHref ? <TextLink href={whatsappHref}>Message us on WhatsApp</TextLink> : null}
        </div>
        {footnote ? <p className="mt-6 text-[1rem] font-semibold">{footnote}</p> : null}
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[11rem] md:h-[15rem]">
        <div className={`${styles.sun} absolute bottom-[-9rem] left-1/2 size-[22rem] -translate-x-1/2 bg-[var(--sc-sun)] md:bottom-[-13rem] md:size-[32rem]`} />
        <div className={`${styles.horizon} absolute inset-x-0 bottom-0 h-[5.5rem] md:h-[6.5rem]`} />
      </div>
    </section>
  );
}
