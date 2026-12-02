import { Button, Riser, TextLink, container } from "./parts";
import styles from "./lido.module.css";

/**
 * The last word, back on the butter glaze where the page began: the line
 * painted large in the shop-sign face, the booking buttons, and the row of
 * yellow tiles that closes the shopfront.
 */
export function Close({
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
    <section id="book" aria-labelledby="book-title" className={`${styles.grain} bg-[var(--lido-butter)] text-[var(--lido-on-butter)]`}>
      <div className={`${container} grid gap-10 py-20 md:py-28 lg:grid-cols-12 lg:items-end lg:gap-x-10`}>
        <h2 id="book-title" className={`${styles.sign} text-[clamp(3.25rem,1.6rem+6.4vw,7.5rem)] lg:col-span-7`}>
          {heading}
        </h2>
        <div className="lg:col-span-5 lg:pb-3">
          {body ? <p className="max-w-[42ch] text-[1.125rem] leading-[1.6]">{body}</p> : null}
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            {onlineBooking ? <Button href={bookHref}>{ctaLabel}</Button> : null}
            {phone && phoneHref ? (
              onlineBooking ? (
                <TextLink href={phoneHref}>Or call {phone}</TextLink>
              ) : (
                <Button href={phoneHref}>Call {phone}</Button>
              )
            ) : null}
          </div>
          {whatsappHref ? (
            <TextLink href={whatsappHref} className="mt-1">
              Message us on WhatsApp
            </TextLink>
          ) : null}
          {footnote ? <p className="mt-6 text-[0.9375rem] opacity-80">{footnote}</p> : null}
        </div>
      </div>
      <Riser />
    </section>
  );
}
