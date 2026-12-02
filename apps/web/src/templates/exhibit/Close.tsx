import { Block, TextLink, container, mono } from "./parts";
import styles from "./exhibit.module.css";

/**
 * The closing wall: the whole field in the show colour, the booking line set
 * as large as the opening headline, and the Book block on the wall colour.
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
    <section id="book" aria-labelledby="book-title" className="bg-[var(--ex-show)] text-[var(--ex-on-show)]">
      <div className={`${container} grid min-h-[min(88svh,52rem)] content-between gap-16 py-20 md:py-28`}>
        <h2 id="book-title" className={`${styles.vinyl} max-w-[14ch] text-[clamp(3.25rem,1.1rem+8vw,9rem)]`}>
          {heading}
        </h2>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-x-6">
          <div className="lg:col-span-6">
            {body ? <p className="max-w-[42ch] text-[1.1875rem] leading-[1.5] md:text-[1.3125rem]">{body}</p> : null}
            {footnote ? <p className={`${mono} mt-6 opacity-80`}>{footnote}</p> : null}
          </div>
          <div className="grid gap-4 lg:col-span-5 lg:col-start-8">
            <Block href={bookHref} tone="wall" className="w-full min-h-[4.25rem] text-[1.1875rem]">
              {onlineBooking ? ctaLabel : "Get in touch"}
            </Block>
            <div className="flex flex-wrap gap-x-8">
              {phone && phoneHref ? <TextLink href={phoneHref}>Call {phone}</TextLink> : null}
              {whatsappHref ? <TextLink href={whatsappHref}>WhatsApp us</TextLink> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
