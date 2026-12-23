import { Button, GlazeLine, Photo, TextLink } from "./parts";
import { TodayLine, type Day } from "./Hours";
import styles from "./kiln.module.css";

/**
 * The dip. The owner's best photo, with the main glaze poured over its top
 * left corner; the words sit on the glaze and the hand reaches out from under
 * it. On phones the glaze comes straight down and settles over the top of the
 * photo.
 */
export function Hero({
  tagline,
  headline,
  subheadline,
  image,
  mobileImage,
  name,
  bookHref,
  ctaLabel,
  pricesHref,
  days,
  timezone,
}: {
  tagline: string;
  headline: string;
  subheadline: string;
  image: string;
  mobileImage: string;
  name: string;
  bookHref: string;
  ctaLabel: string;
  pricesHref: string | null;
  days: Day[];
  timezone: string;
}) {
  const wide = image || mobileImage;
  const phone = mobileImage || image;
  const alt = `Nails by ${name}`;

  return (
    <section id="top" aria-labelledby="hero-title" data-photo={Boolean(wide)} className={`${styles.hero} ${styles.clay}`}>
      {wide ? (
        <div className={styles.heroPhoto}>
          {wide === phone ? (
            <Photo src={wide} alt={alt} sizes="(min-width: 1024px) 60vw, 100vw" priority />
          ) : (
            <>
              <Photo src={wide} alt={alt} sizes="(min-width: 1024px) 60vw, 1px" priority className="hidden lg:block" />
              <Photo src={phone} alt={alt} sizes="(min-width: 1024px) 1px, 100vw" priority className="lg:hidden" />
            </>
          )}
        </div>
      ) : null}
      <div aria-hidden className={styles.dip}>
        <span className={styles.dipPool} />
      </div>

      <div className={styles.heroWords}>
        <div className="mx-auto flex h-full w-full max-w-[1400px] items-center px-5 sm:px-8 lg:px-14">
          <div className={styles.heroCopy}>
            {tagline ? <p className="text-[1.0625rem] font-medium">{tagline}</p> : null}
            <h1 id="hero-title" className={`${styles.display} ${styles.h1} ${tagline ? "mt-5" : ""}`}>
              {headline}
            </h1>
            {subheadline ? <p className="mt-6 max-w-[31rem] text-[1.1875rem] leading-[1.5] lg:text-[1.3125rem]">{subheadline}</p> : null}
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Button href={bookHref} tone="bare">
                {ctaLabel}
              </Button>
              {pricesHref ? <TextLink href={pricesHref}>Services and prices</TextLink> : null}
            </div>
            {days.length ? (
              <p className="mt-6 tabular-nums">
                <TodayLine days={days} timezone={timezone} />
              </p>
            ) : null}
          </div>
        </div>
        <GlazeLine className="lg:hidden" />
      </div>
    </section>
  );
}
