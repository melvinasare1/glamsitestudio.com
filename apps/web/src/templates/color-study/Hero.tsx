/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources) */
import { Button, Photo, Stroke, TextLink, container, photoSources } from "./parts";
import { buttonOn } from "./pigment";
import styles from "./study.module.css";

/**
 * The bench top. A sheet of accent acetate carries the words and laps over
 * the edge of the best photo, tinting it; a tint bowl of the main color and
 * a painted stroke cross it too, so real new colors appear wherever two
 * things overlap. The words never sit on an overlap.
 *
 * Phones put the photo first, with the sheet pulled up over its lower edge.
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
  colors,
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
  colors: { accent: string; main: string; lime: string };
}) {
  const photo = image || mobileImage;
  const alt = `Hair color at ${name}`;
  // Words that run long step down a size so they stay on their sheet.
  const size = headline.length > 44 ? styles.h1Long : styles.h1;

  return (
    <section id="top" aria-labelledby="hero-title" data-photo={Boolean(photo)} className={`${styles.hero} relative isolate overflow-hidden`}>
      {photo ? (
        <div className={styles.heroPhoto}>
          {image && mobileImage ? (
            <picture>
              <source media="(max-width: 767px)" {...photoSources(mobileImage, "100vw", true)} />
              <img
                {...photoSources(image, "(min-width: 1024px) 60vw, 100vw", true)}
                alt={alt}
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </picture>
          ) : (
            <Photo src={photo} alt={alt} sizes="(min-width: 1024px) 60vw, 100vw" priority />
          )}
        </div>
      ) : null}

      <div aria-hidden className={`${styles.heroSheet} ${styles.blend}`} style={{ background: colors.accent }} />
      {photo ? (
        <>
          <div aria-hidden className={`${styles.heroBowl} ${styles.blend}`} style={{ borderColor: colors.main }} />
          <Stroke color={colors.lime} variant={1} blend className={styles.heroStroke} />
        </>
      ) : null}

      <div className={`${container} ${styles.heroWords} relative z-10 text-[var(--cs-on-accent)]`}>
        {tagline ? <p className="text-[1rem] font-semibold sm:text-[1.0625rem]">{tagline}</p> : null}
        <h1 id="hero-title" className={`${styles.display} ${size} mt-4 lg:mt-6`}>
          {headline}
        </h1>
        {subheadline ? <p className="mt-5 max-w-[30rem] text-[1.125rem] leading-[1.5] lg:mt-7 lg:text-[1.25rem]">{subheadline}</p> : null}
        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-9">
          <Button href={bookHref} tone={buttonOn(colors.accent)}>{ctaLabel}</Button>
          {pricesHref ? <TextLink href={pricesHref}>See services and prices</TextLink> : null}
        </div>
      </div>
    </section>
  );
}
