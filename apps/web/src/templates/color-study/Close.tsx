import { Button, Stroke, TextLink, container } from "./parts";
import { buttonOn } from "./pigment";
import styles from "./study.module.css";

/** The close: one wide stroke of the main color with the last call to book, crossed top and bottom by the other pigments. */
export function Close({
  heading,
  body,
  bookHref,
  ctaLabel,
  onlineBooking,
  phone,
  phoneHref,
  whatsappHref,
  colors,
}: {
  heading: string;
  body: string;
  bookHref: string;
  ctaLabel: string;
  onlineBooking: boolean;
  phone: string;
  phoneHref: string | null;
  whatsappHref: string | null;
  colors: { main: string; pink: string; lime: string; accent: string };
}) {
  const tone = buttonOn(colors.main);
  return (
    <section id="book" aria-labelledby="book-title" className={`${styles.close} relative isolate overflow-hidden`}>
      <Stroke color={colors.main} variant={0} blend className={styles.closeMain} />
      <Stroke color={colors.pink} variant={1} blend className={styles.closeTop} />
      <Stroke color={colors.lime} variant={2} blend className={styles.closeBottom} />
      <div className={`${container} relative z-10 text-[var(--cs-on-main)]`}>
        <div className="max-w-[86%] lg:max-w-[52rem]">
          <h2 id="book-title" className={`${styles.display} ${styles.closeTitle}`}>
            {heading}
          </h2>
          {body ? <p className="mt-5 max-w-[34rem] text-[1.125rem] leading-[1.55] lg:text-[1.25rem]">{body}</p> : null}
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
            {onlineBooking ? (
              <Button href={bookHref} tone={tone}>
                {ctaLabel}
              </Button>
            ) : phone && phoneHref ? (
              <Button href={phoneHref} tone={tone}>
                Call {phone}
              </Button>
            ) : (
              <Button href={bookHref} tone={tone}>
                Get in touch
              </Button>
            )}
            {whatsappHref ? <TextLink href={whatsappHref}>Message us on WhatsApp</TextLink> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
