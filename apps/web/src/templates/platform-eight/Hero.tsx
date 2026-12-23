import { HeroPhoto } from "../HeroPhoto";
import { Arrow, Button, TextLink, container, photoSources } from "./parts";
import { TodayLine, type Day } from "./Hours";
import styles from "./platform.module.css";

const UNSPLASH = /^https:\/\/images\.unsplash\.com\//;

/**
 * The headline is the sign: white on black, edge to edge, with one arrow. The
 * photo hangs directly under it with no gap, so whatever is in the picture
 * comes out from under the sign, and the way in (Book, prices, today's hours)
 * sits beside it.
 */
export function Hero({
  tagline,
  headline,
  subheadline,
  image,
  mobileImage,
  bookHref,
  ctaLabel,
  pricesHref,
  today,
}: {
  tagline: string;
  headline: string;
  subheadline: string;
  image: string;
  mobileImage: string;
  bookHref: string;
  ctaLabel: string;
  pricesHref: string | null;
  today: { days: Day[]; timezone: string; street: string; href: string } | null;
}) {
  const photo = image || mobileImage;
  const size = headline.length <= 26 ? "short" : headline.length <= 46 ? "medium" : "long";
  return (
    <section id="top" aria-labelledby="hero-title">
      <div className={styles.ink}>
        <div className={`${container} flex items-end justify-between gap-6 pb-7 pt-6 md:pb-9 md:pt-8`}>
          <h1 id="hero-title" data-size={size} className={`${styles.sign} ${styles.headline}`}>
            {headline}
          </h1>
          <Arrow to="down" className={styles.heroArrow} />
        </div>
      </div>

      <div className={photo ? styles.heroGrid : ""}>
        {photo ? (
          <div className={styles.heroPhoto}>
            {UNSPLASH.test(photo) && !mobileImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img {...photoSources(photo, "(min-width: 1024px) 62vw, 100vw", true)} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-[50%_0%]" />
            ) : (
              <HeroPhoto image={image} mobileImage={mobileImage} priority sizes="(min-width: 1024px) 62vw, 100vw" mobileMaxWidth={1023} className="object-cover object-[50%_0%]" />
            )}
          </div>
        ) : null}
        <div className={`${styles.heroText} ${photo ? "" : container}`}>
          {tagline ? <p className="text-[1.0625rem] font-bold">{tagline}</p> : null}
          {subheadline ? <p className="mt-3 max-w-[30rem] text-[1.25rem] leading-[1.45] lg:text-[1.4375rem]">{subheadline}</p> : null}
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2">
            <Button href={bookHref}>{ctaLabel}</Button>
            {pricesHref ? <TextLink href={pricesHref}>See prices</TextLink> : null}
          </div>
          {today ? (
            <p className="mt-6 lg:mt-auto lg:pt-8">
              <TextLink href={today.href}>
                <TodayLine days={today.days} timezone={today.timezone} fallback="Opening hours" />
              </TextLink>
              {today.street ? <span className="block">{today.street}</span> : null}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
