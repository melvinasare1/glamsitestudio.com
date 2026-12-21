import { Block, Photo, TextLink, container, mono, photoSources, quiet } from "./parts";
import styles from "./exhibit.module.css";
import { capPhoneDensity } from "../media";

/**
 * The opening wall. The headline is set as wall vinyl in ink; one portrait
 * hangs off-centre beside it (on phones too: 86% wide, pushed right, the
 * way a work hangs off the wall's centre). A museum wall label sits beside
 * the work: the salon, its line, its street, and whether it's open today.
 * Phones put the Book row straight under the headline, then the portrait,
 * then the subline, so the action and the work share the first screen.
 */
export function Hero({
  id,
  name,
  headline,
  subheadline,
  tagline,
  image,
  mobileImage,
  bookHref,
  ctaLabel,
  pricesHref,
  street,
  today,
}: {
  id: string;
  name: string;
  headline: string;
  subheadline: string;
  tagline: string;
  image: string;
  mobileImage: string;
  bookHref: string;
  ctaLabel: string;
  pricesHref: string | null;
  street: string;
  today: React.ReactNode;
}) {
  const lines = headline.trim().split(/\s+/);
  const photo = image || mobileImage;

  const label = (
    <div className="grid gap-1 text-[0.9375rem] leading-snug">
      <p className="font-semibold">{name}</p>
      {tagline ? <p className={quiet}>{tagline}</p> : null}
      {street ? <p className={quiet}>{street}</p> : null}
      {today ? <p className={`${mono} mt-1`}>{today}</p> : null}
    </div>
  );

  return (
    <section id={id} aria-labelledby="hero-title" className="relative overflow-hidden bg-[var(--ex-wall)] pb-14 pt-6 sm:pt-10 lg:pb-24 lg:pt-10">
      <div className={`${container} grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-6`}>
        <h1
          id="hero-title"
          className={`${styles.vinyl} relative z-10 text-[clamp(3.5rem,1rem+8.6vw,9rem)] lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:self-start`}
        >
          {lines.map((word, index) => (
            <span key={`${word}-${index}`} className={`${styles.rise} inline-block`} style={{ "--i": index } as React.CSSProperties}>
              {word}
              {index < lines.length - 1 ? " " : ""}
            </span>
          ))}
        </h1>

        {photo ? (
          <figure className="relative order-3 ml-auto mt-6 w-[86%] sm:w-[70%] lg:order-none lg:col-span-5 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:ml-0 lg:mt-[clamp(2rem,4vw,4rem)] lg:w-auto">
            <div className={`${styles.hang} relative aspect-[4/5] overflow-hidden bg-[var(--ex-floor)]`}>
              <picture>
                {mobileImage && image ? <source media="(max-width: 767px)" sizes={capPhoneDensity("100vw")} srcSet={photoSources(mobileImage, "100vw", true).srcSet} /> : null}
                <Photo
                  src={image || mobileImage}
                  alt={`Hair by ${name}`}
                  sizes={capPhoneDensity("(min-width: 1024px) 40vw, 100vw")}
                  priority
                  className={styles.hangImg}
                />
              </picture>
            </div>
            {/* The wall label: a tag over the photo's foot on phones, hung beside the work's lower left on desktop. */}
            <figcaption className={`${styles.labelIn} relative -mt-12 mr-auto w-[min(17rem,92%)] -translate-x-[8%] bg-[var(--ex-wall)] px-4 py-4 lg:absolute lg:bottom-0 lg:right-[calc(100%+1.5rem)] lg:mt-0 lg:w-[15rem] lg:translate-x-0 lg:bg-transparent lg:p-0`}>
              {label}
            </figcaption>
          </figure>
        ) : (
          <div className="mt-8 lg:col-span-4 lg:col-start-9 lg:row-start-2">{label}</div>
        )}

        {/* Phones: this wrapper dissolves (contents) so the Book row sits under the headline, then the portrait, then the subline. */}
        <div className="contents lg:col-span-5 lg:row-start-2 lg:mt-8 lg:grid lg:max-w-[34rem] lg:gap-8 lg:self-start">
          {subheadline ? (
            <p
              className={`${styles.rise} order-4 mt-8 max-w-[34rem] text-[1.1875rem] leading-[1.5] md:text-[1.3125rem] lg:order-none lg:mt-0`}
              style={{ "--i": lines.length } as React.CSSProperties}
            >
              {subheadline}
            </p>
          ) : null}
          <div
            className={`${styles.rise} order-2 mt-6 flex items-center gap-6 sm:gap-8 lg:order-none lg:mt-0`}
            style={{ "--i": lines.length + 1 } as React.CSSProperties}
          >
            <Block href={bookHref} className="min-w-0 flex-1 sm:min-w-[17rem] sm:flex-none">
              {ctaLabel}
            </Block>
            {pricesHref ? (
              <TextLink href={pricesHref} className="shrink-0">
                See prices
              </TextLink>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
