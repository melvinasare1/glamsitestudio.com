/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources) */
import { Button, Photo, Riser, TextLink, container, photoSources, quiet } from "./parts";
import styles from "./lido.module.css";

/**
 * The opening reads like the old café's shopfront. A butter-yellow fascia
 * with the salon's name painted across it; under it the headline, a short
 * introduction and the Book button; then the "window": a big photograph of
 * the salon at work beside a second of the work itself, sitting on one slim
 * row of yellow tiles where the stall riser would be.
 */
export function Hero({
  id,
  signId,
  name,
  headline,
  subheadline,
  tagline,
  street,
  image,
  mobileImage,
  second,
  bookHref,
  ctaLabel,
  pricesHref,
  today,
}: {
  id: string;
  signId: string;
  name: string;
  headline: string;
  subheadline: string;
  tagline: string;
  street: string;
  image: string;
  mobileImage: string;
  second: { image: string; caption: string } | null;
  bookHref: string;
  ctaLabel: string;
  pricesHref: string | null;
  today: React.ReactNode;
}) {
  // Long names step down so the sign always fits on one line.
  const signSize = `min(${Math.min(26, 104 / Math.max(name.length, 3)).toFixed(2)}vw, ${Math.min(9.5, 40 / Math.max(name.length, 3)).toFixed(2)}rem)`;

  return (
    <section id={id} aria-labelledby="hero-title" className="pb-16 md:pb-24">
      <div className={`${styles.grain} bg-[var(--lido-butter)] text-[var(--lido-on-butter)]`}>
        <div className={`${container} flex flex-col gap-4 pb-6 pt-7 sm:pb-8 md:flex-row md:items-end md:justify-between md:gap-10 md:pt-10 lg:pb-5 lg:pt-6`}>
          <p id={signId} aria-hidden className={`${styles.sign} -ml-[0.04em] whitespace-nowrap`} style={{ fontSize: signSize }}>
            {name}
          </p>
          {tagline || street || today ? (
            <div className="grid gap-0.5 pb-1 text-[0.9375rem] leading-snug md:max-w-[24rem] md:pb-[0.9em] md:text-right">
              {tagline ? <p className="font-semibold">{tagline}</p> : null}
              {street ? <p>{street}</p> : null}
              {today ? <p className={styles.tabular}>{today}</p> : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className={`${container} grid gap-6 pt-10 md:pt-14 lg:grid-cols-12 lg:items-end lg:gap-x-10 lg:pt-8`}>
        <h1 id="hero-title" className={`${styles.serif} text-[clamp(2.5rem,1.45rem+3.2vw,4rem)] lg:col-span-7`}>
          {headline}
        </h1>
        <div className="lg:col-span-5 lg:pb-2">
          {subheadline ? <p className={`max-w-[44ch] text-[1.0625rem] leading-[1.65] md:text-[1.125rem] ${quiet}`}>{subheadline}</p> : null}
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Button href={bookHref}>{ctaLabel}</Button>
            {pricesHref ? <TextLink href={pricesHref}>See prices</TextLink> : null}
          </div>
        </div>
      </div>

      {image ? (
        <div className={`${container} mt-10 md:mt-14 lg:mt-8`}>
          <div className="grid grid-cols-12 gap-2 sm:gap-3">
            <div
              className={`${styles.settle} relative col-span-12 aspect-[4/5] overflow-hidden rounded-t-[4px] bg-[var(--lido-peach)] sm:aspect-[16/10] lg:aspect-auto lg:h-[clamp(20rem,calc(100svh-33.5rem),40rem)] ${second ? "sm:col-span-8" : ""}`}
              style={{ "--i": 0 } as React.CSSProperties}
            >
              {mobileImage ? (
                <picture>
                  <source media="(max-width: 639px)" {...photoSources(mobileImage, "100vw", true)} />
                  <img
                    {...photoSources(image, "(min-width: 640px) 66vw, 100vw", true)}
                    alt={`A stylist at work in ${name}`}
                    fetchPriority="high"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </picture>
              ) : (
                <Photo src={image} alt={`A stylist at work in ${name}`} sizes="(min-width: 640px) 66vw, 100vw" priority />
              )}
            </div>
            {second ? (
              <div
                className={`${styles.settle} relative col-span-4 hidden overflow-hidden rounded-t-[4px] bg-[var(--lido-peach)] sm:block`}
                style={{ "--i": 1 } as React.CSSProperties}
              >
                <Photo src={second.image} alt={second.caption || `Hair by ${name}`} sizes="33vw" />
              </div>
            ) : null}
          </div>
          <Riser className="mt-2 sm:mt-3" />
        </div>
      ) : null}
    </section>
  );
}
