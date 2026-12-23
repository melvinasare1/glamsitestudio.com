import { capPhoneDensity } from "../media";
import { Button, Photo, Rhythm, container, widestWord } from "./parts";
import styles from "./sideb.module.css";

/**
 * The room as you walk in: lights down, one person lit from the side. The
 * photo has no frame. Its edges fall away into the dark, so any owner's
 * photo reads as a pool of light on a stage, and the headline sits in the
 * shadow beside it. The light comes up once on load; the words and the Book
 * button are there from the first paint.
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
  today,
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
  today: React.ReactNode;
}) {
  const alt = `Hair by ${name}`;
  const sizes = capPhoneDensity("(min-width: 1024px) 62vw, 100vw");
  const lit = Boolean(image || mobileImage);
  return (
    <section id="top" aria-labelledby="hero-title" data-lit={lit} className={styles.hero}>
      {lit ? (
        <div className={styles.heroLight}>
          {image ? <Photo src={image} alt={alt} sizes={sizes} priority className={mobileImage ? "hidden md:block" : ""} /> : null}
          {mobileImage ? <Photo src={mobileImage} alt={alt} sizes="100vw" priority className={image ? "md:hidden" : ""} /> : null}
        </div>
      ) : null}
      <div className={`${container} ${styles.heroCopy}`}>
        {tagline ? <p className="text-[1rem] font-medium md:text-[1.125rem]">{tagline}</p> : null}
        <h1 id="hero-title" className={`${styles.display} ${styles.h1} mt-4`} style={{ "--widest": widestWord(headline) } as React.CSSProperties}>
          <Rhythm>{headline}</Rhythm>
        </h1>
        {subheadline ? <p className="mt-6 max-w-[31rem] text-[1.125rem] leading-[1.55] md:text-[1.25rem]">{subheadline}</p> : null}
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
          <Button href={bookHref}>{ctaLabel}</Button>
          {pricesHref ? (
            <Button href={pricesHref} tone="plain">
              Services &amp; prices
            </Button>
          ) : null}
        </div>
        {today}
      </div>
    </section>
  );
}
