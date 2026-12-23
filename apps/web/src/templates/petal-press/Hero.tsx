/* eslint-disable @next/next/no-img-element -- photoSources gives the <img> its srcset */
import { Bloom, Sprig } from "./Print";
import { longestWord } from "./look";
import { Button, TextLink, container, photoSources } from "./parts";
import styles from "./petal.module.css";

/**
 * A two-block print. The first block is one enormous flower in marigold; the
 * second is the headline, in ink, printed straight over it. Beside them the
 * best photo runs off the page, its near edge cut by hand.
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
}) {
  const desk = image || mobileImage;
  const phone = mobileImage || image;
  const sizes = "(min-width: 1024px) 50vw, 100vw";

  return (
    <section id="top" aria-labelledby="hero-title" className={`${styles.hero} relative overflow-hidden`} data-photo={Boolean(desk)}>
      <Bloom name="daisy" plain className={styles.heroBloom} />
      <div className={`${container} ${styles.heroGrid} relative`}>
        <div className="relative z-10 flex flex-col justify-center py-10 sm:py-14 lg:py-16">
          {tagline ? <p className="text-[1.0625rem] font-semibold">{tagline}</p> : null}
          <h1 id="hero-title" className={`${styles.block} ${styles.heroTitle} mt-3`} style={{ "--longest": longestWord(headline) } as React.CSSProperties}>
            {headline}
          </h1>
          {subheadline ? <p className="mt-6 max-w-[31rem] text-[1.1875rem] font-medium leading-[1.5] md:text-[1.3125rem]">{subheadline}</p> : null}
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Button href={bookHref}>{ctaLabel}</Button>
            {pricesHref ? <TextLink href={pricesHref}>Services and prices</TextLink> : null}
          </div>
        </div>
        {desk ? (
          <div className={styles.heroPhoto}>
            <picture>
              {phone !== desk ? <source media="(max-width: 1023px)" {...{ srcSet: photoSources(phone, "100vw").srcSet, sizes: photoSources(phone, "100vw").sizes }} /> : null}
              <img
                {...photoSources(desk, sizes, true)}
                alt={`Nails by ${name}`}
                fetchPriority="high"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </picture>
          </div>
        ) : null}
      </div>
      {desk ? <Sprig className={styles.heroSprig} /> : null}
    </section>
  );
}
