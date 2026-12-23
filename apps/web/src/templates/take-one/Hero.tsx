import { HeroPhoto } from "../HeroPhoto";
import { Button, FrameMarks, TextLink, quiet } from "./parts";
import styles from "./takeone.module.css";

/**
 * The opening shot. One widescreen frame runs edge to edge in the dark, and
 * the headline is its title card: centered, wide, half over the picture and
 * half on the black beneath it. Phones get a tall frame instead.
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
  today: React.ReactNode;
}) {
  const pictured = Boolean(image || mobileImage);
  return (
    <section id="top" aria-labelledby="hero-title" className={`${styles.room} pb-16 md:pb-20`}>
      {pictured ? (
        <div className={`${styles.shot} ${styles.grain}`}>
          <HeroPhoto image={image} mobileImage={mobileImage} priority className={styles.shotPhoto} />
          <span aria-hidden className={styles.shotFade} />
          <FrameMarks />
        </div>
      ) : null}
      <div className={`${pictured ? styles.titleCard : "pt-20 md:pt-28"} relative mx-auto w-full max-w-[1400px] px-5 text-center sm:px-8 lg:px-12`}>
        <h1 id="hero-title" className={`${styles.title} ${styles.h1} ${headline.length > 34 ? styles.h1Long : ""}`}>
          {headline}
        </h1>
        {subheadline ? <p className={`mx-auto mt-5 max-w-[38rem] text-pretty text-[1.125rem] leading-[1.55] md:mt-6 md:text-[1.25rem] ${quiet}`}>{subheadline}</p> : null}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <Button href={bookHref}>{ctaLabel}</Button>
          {pricesHref ? <TextLink href={pricesHref}>See services and prices</TextLink> : null}
        </div>
        {tagline || today ? (
          <p className={`mt-8 flex flex-wrap justify-center gap-x-6 gap-y-1 text-[0.9375rem] ${quiet}`}>
            {tagline ? <span>{tagline}</span> : null}
            {today ? <span>{today}</span> : null}
          </p>
        ) : null}
      </div>
    </section>
  );
}
