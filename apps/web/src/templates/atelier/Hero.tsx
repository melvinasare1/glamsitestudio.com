import { Button, Photo, TextLink, container, label, photoSources } from "./parts";
import styles from "./atelier.module.css";
import { capPhoneDensity } from "../media";

/**
 * Opening spread: the brand colour as a full-height field with the owner's
 * best photo melting into it. The headline crosses from the field onto the
 * photo on wide screens and overlaps the photo's foot on phones.
 */
export function Hero({
  id,
  headline,
  subheadline,
  tagline,
  image,
  mobileImage,
  bookHref,
  ctaLabel,
  pricesHref,
  facts,
  today = null,
}: {
  id: string;
  headline: string;
  subheadline: string;
  tagline: string;
  image: string;
  mobileImage: string;
  bookHref: string;
  ctaLabel: string;
  pricesHref: string | null;
  /** Short lines for the hero's foot: positioning, address, hours. */
  facts: string[];
  /** Today's opening hours, rendered in the browser; null when hours aren't shown. */
  today?: React.ReactNode;
}) {
  const hasPhoto = Boolean(image || mobileImage);
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="relative flex min-h-[calc(100svh-4rem)] flex-col lg:-mt-16 overflow-hidden bg-[var(--at-brand)] text-[var(--at-on-brand)] lg:min-h-[max(calc(100svh-2rem),640px)]"
    >
      {hasPhoto ? (
        <div className="relative h-[60svh] min-h-[360px] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[56%]">
          <div className={`${styles.heroPhoto} absolute inset-0`}>
            {mobileImage && image && mobileImage !== image ? (
              // The phone photo below the wide layout; the browser downloads only one.
              <picture>
                <source media="(max-width: 1023px)" sizes={capPhoneDensity("100vw")} srcSet={photoSources(mobileImage, "100vw", true).srcSet} />
                <Photo src={image} alt="" sizes="56vw" priority position="50% 22%" />
              </picture>
            ) : (
              <Photo
                src={image || mobileImage}
                alt=""
                sizes={capPhoneDensity("(min-width: 1024px) 56vw, 100vw")}
                priority
                position="50% 22%"
              />
            )}
          </div>
        </div>
      ) : (
        <div className="h-28" aria-hidden />
      )}

      <div className={`${container} relative z-10 flex flex-1 flex-col ${hasPhoto ? "-mt-24 lg:mt-0" : ""} lg:pt-16`}>
        <div className="flex flex-1 flex-col justify-end pb-10 lg:max-w-[74%] lg:pb-14 lg:pt-24">
          <h1
            id={`${id}-title`}
            className={`${styles.heroLine} font-[family-name:var(--at-heading)] text-[clamp(2.75rem,1.05rem+5.5vw,6rem)] [font-weight:var(--at-heading-weight)] leading-[0.98] tracking-[-0.012em] [font-stretch:var(--at-heading-stretch)] [text-wrap:balance]`}
          >
            {headline}
          </h1>
          {subheadline ? (
            <p
              style={{ "--i": 1 } as React.CSSProperties}
              className={`${styles.heroLine} mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed opacity-90 md:text-[1.1875rem]`}
            >
              {subheadline}
            </p>
          ) : null}
          <div
            style={{ "--i": 2 } as React.CSSProperties}
            className={`${styles.heroLine} mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-7`}
          >
            <Button href={bookHref} tone="light" className="w-full justify-center sm:w-auto">
              {ctaLabel}
            </Button>
            {pricesHref ? (
              <TextLink href={pricesHref} className="self-center sm:self-auto">
                See services &amp; prices
              </TextLink>
            ) : null}
          </div>
        </div>

        {facts.length || today ? (
          <ul
            className={`${styles.heroFade} ${label} flex flex-col gap-2 border-t border-[color-mix(in_srgb,currentColor_28%,transparent)] py-5 sm:flex-row sm:flex-wrap sm:gap-x-8 lg:max-w-[64%]`}
          >
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
            {today ? <li>{today}</li> : null}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
