import { Button, FrameMarks, TextLink } from "./parts";
import styles from "./takeone.module.css";

/** The last shot: a full frame of lamp light with one title card and one thing to do. */
export function LastShot({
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
    <section id="book" aria-labelledby="book-title" className={`${styles.lamp} relative flex min-h-[34rem] flex-col items-center justify-center px-8 py-24 text-center md:min-h-[42rem]`}>
      <FrameMarks />
      <h2 id="book-title" className={`${styles.title} ${styles.last} max-w-[16ch]`}>
        {heading}
      </h2>
      {body ? <p className="mt-6 max-w-[34rem] text-pretty text-[1.1875rem] font-medium leading-[1.55]">{body}</p> : null}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
        <Button href={bookHref} tone="ink">
          {ctaLabel}
        </Button>
        {!onlineBooking && whatsappHref ? <TextLink href={whatsappHref}>Message us on WhatsApp</TextLink> : phone && phoneHref ? <TextLink href={phoneHref}>Call {phone}</TextLink> : null}
      </div>
    </section>
  );
}
