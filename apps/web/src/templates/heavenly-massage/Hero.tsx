import Image from "next/image";
import { BookingStrip, type StripTreatment } from "./BookingStrip";
import { OpenToday, type Day } from "./Hours";
import { Section, type Ground } from "./parts";
import styles from "./hm.module.css";

/**
 * The room, and a way in. On wide screens the photo holds seven columns
 * from the top-left edge, with the headline low beside it and the booking
 * strip underneath. On phones the headline sits over the photo's lower
 * edge (the two share one grid cell, so a long headline grows the photo
 * rather than spilling off it) and the strip follows straight after.
 */
export function Hero({
  ground,
  headline,
  subheadline,
  image,
  mobileImage,
  treatments,
  bookHref,
  bookLabel,
  menuHref,
  days,
  timezone,
}: {
  ground: Ground;
  headline: string;
  subheadline: string;
  image: string;
  mobileImage: string;
  treatments: StripTreatment[];
  bookHref: string;
  bookLabel: string;
  menuHref: string | null;
  days: Day[];
  timezone: string;
}) {
  const photo = image || mobileImage;
  const side = "lg:col-span-5 lg:col-start-8 lg:pl-12 lg:pr-12 xl:pl-16";
  return (
    <Section id="top" ground={ground} labelledBy="hm-hero-title" className="!bg-none">
      <div className={`grid ${photo ? "lg:min-h-[min(calc(100svh-4rem),920px)] lg:grid-cols-12 lg:grid-rows-[1fr_auto]" : ""}`}>
        {photo ? (
          <div className="relative col-start-1 row-start-1 min-h-[56svh] overflow-hidden bg-[var(--hm-oak)] lg:col-span-7 lg:row-span-2 lg:min-h-0">
            {mobileImage && image && mobileImage !== image ? (
              <>
                <Image src={mobileImage} alt="" fill priority sizes="100vw" className={`${styles.settle} object-cover lg:hidden`} />
                <Image src={image} alt="" fill priority sizes="58vw" className={`${styles.settle} hidden object-cover lg:block`} />
              </>
            ) : (
              <Image src={photo} alt="" fill priority sizes="(min-width: 1024px) 58vw, 100vw" className={`${styles.settle} object-cover`} />
            )}
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[rgb(26_18_14/0.8)] via-[rgb(26_18_14/0.35)] to-transparent lg:hidden"
            />
          </div>
        ) : null}

        <h1
          id="hm-hero-title"
          className={`${styles.display} ${styles.lift} relative col-start-1 row-start-1 self-end px-5 text-[clamp(3.25rem,2.2rem+4.4vw,6rem)] leading-[0.92] sm:px-8 ${
            photo
              ? `pb-7 pt-28 text-[var(--hm-cream)] lg:row-span-1 lg:pb-0 lg:pt-16 lg:text-[color:var(--on)] ${side}`
              : "pt-14 lg:max-w-3xl lg:px-12"
          }`}
        >
          {headline}
        </h1>

        <div className={`px-5 pb-14 pt-7 sm:px-8 lg:pb-14 ${photo ? `lg:row-start-2 lg:pt-6 ${side}` : "lg:max-w-3xl lg:px-12"}`}>
          {subheadline ? (
            <p className={`${styles.lift} max-w-[42ch] text-[1.0625rem] leading-relaxed opacity-80`} style={{ "--delay": "120ms" } as React.CSSProperties}>
              {subheadline}
            </p>
          ) : null}
          <div className={`${styles.lift} mt-8 lg:mt-10`} style={{ "--delay": "220ms" } as React.CSSProperties}>
            <BookingStrip treatments={treatments} bookHref={bookHref} bookLabel={bookLabel} menuHref={menuHref} />
          </div>
          {days.length ? <OpenToday days={days} timezone={timezone} className="mt-6" /> : null}
        </div>
      </div>
    </Section>
  );
}
