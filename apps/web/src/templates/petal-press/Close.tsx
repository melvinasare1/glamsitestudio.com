import { Bloom, CutEdge } from "./Print";
import { Button, TextLink, container } from "./parts";
import { SHEET, inkStyle, longestWord, type Inking } from "./look";
import styles from "./petal.module.css";

/** The booking banner: one flower at full size, one line, one button. */
export function Close({
  heading,
  body,
  bookHref,
  ctaLabel,
  onlineBooking,
  phone,
  phoneHref,
  inking,
}: {
  heading: string;
  body: string;
  bookHref: string;
  ctaLabel: string;
  onlineBooking: boolean;
  phone: string;
  phoneHref: string | null;
  inking: Inking;
}) {
  const tone = inking.text === SHEET ? "sheet" : "ink";
  const call = phone && phoneHref ? phoneHref : null;
  return (
    <section id="book" aria-labelledby="book-title" className={`${styles.ground} ${styles.close} relative`} style={inkStyle(inking)}>
      <CutEdge color={inking.ground} />
      <div className={`${styles.closeArt} pointer-events-none absolute inset-0 overflow-hidden`}>
        <Bloom name="poppy" className={styles.closeBloom} />
      </div>
      <div className={`${container} relative ${styles.closeBody}`}>
        <h2 id="book-title" className={`${styles.block} ${styles.closeTitle}`} style={{ "--longest": longestWord(heading) } as React.CSSProperties}>
          {heading}
        </h2>
        {body ? <p className="mt-6 max-w-[25rem] text-[1.1875rem] font-medium leading-[1.55]">{body}</p> : null}
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          {!onlineBooking && call ? <Button href={call} tone={tone}>Call {phone}</Button> : <Button href={bookHref} tone={tone}>{ctaLabel}</Button>}
          {onlineBooking && call ? <TextLink href={call}>Or call {phone}</TextLink> : null}
        </div>
      </div>
    </section>
  );
}
