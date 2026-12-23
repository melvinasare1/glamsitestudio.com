import { Button, OpeningPhoto, Outsole, Panel, TextLink, container } from "./parts";
import { TodayLine, type Day } from "./Hours";
import styles from "./freshpair.module.css";

/** Every curve in the opening, in a 100 × 100 box (see Panel). */
const VAMP = "M0 0 H50 C53 15 43.5 28 43.5 45 C43.5 70 54 86 71 100 H0 Z";
const VAMP_STITCH = ["M48.7 0 C51.4 15 42.2 28 42.2 45.4 C42.2 71 52.6 87 69 100", "M47.9 0 C50.6 15 41.4 28 41.4 45.6 C41.4 71.8 51.8 87.8 67.8 100"];
const HEEL = "M100 41 L91.5 44.5 C87.6 46.2 88 52 87.4 58 C85.8 76 80 89 73 100 H100 Z";
const HEEL_STITCH = ["M100 43.6 L92.4 46.8 C89.2 48.2 89.4 53 88.8 58.8 C87.2 77 81.6 89.6 75 100"];
const COLLAR = "M73 0 C76 12 85 19.5 100 19.5 V0 Z";
const COLLAR_STITCH = ["M74.6 0 C77.4 10 86 17 100 17"];

/**
 * The opening, built the way a shoe upper is: the photo is the base layer,
 * three cut panels are laid over it and stitched down, and the whole thing
 * sits on a midsole and a gum outsole. Nothing is drawn as a shoe.
 *
 * The four swatches recolor the panels here and everywhere else on the page.
 * They are plain radio buttons; the switch itself is CSS (`.root:has(…)`).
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
  ways,
  days,
  timezone,
  street,
  visitHref,
}: {
  tagline: string;
  headline: string;
  subheadline: string;
  image: string;
  mobileImage: string;
  bookHref: string;
  ctaLabel: string;
  pricesHref: string | null;
  ways: [string, string][];
  days: Day[];
  timezone: string;
  street: string;
  visitHref: string | null;
}) {
  const longest = Math.max(6, ...headline.split(/\s+/).map((word) => word.length));
  const wide = image || mobileImage;
  const phone = mobileImage || image;

  return (
    <section id="top" aria-labelledby="hero-title" data-photo={Boolean(wide)} className={styles.hero}>
      <div className={styles.upper}>
        {wide ? (
          <div className={styles.quarter}>
            <OpeningPhoto wide={wide} phone={phone} className="object-[50%_58%]" />
          </div>
        ) : null}

        <Panel shape={COLLAR} stitches={COLLAR_STITCH} fill="var(--collar)" thread="var(--on-collar)" className="hidden lg:block" />
        <Panel shape={HEEL} stitches={HEEL_STITCH} fill="var(--heel)" thread="var(--on-heel)" className="hidden lg:block" />
        <Panel shape={VAMP} stitches={VAMP_STITCH} fill="var(--vamp)" thread="var(--on-vamp)" className="hidden lg:block" />

        <div className={`${styles.vampCopy} ${container}`}>
          <div className={styles.copy}>
            {tagline ? <p className="text-[1rem] font-semibold">{tagline}</p> : null}
            <h1 id="hero-title" className={`${styles.mold} ${styles.h1} mt-4`} style={{ "--longest": longest } as React.CSSProperties}>
              {headline}
            </h1>
            {subheadline ? <p className="mt-5 max-w-[34ch] text-[1.125rem] leading-[1.5] lg:text-[1.25rem]">{subheadline}</p> : null}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button href={bookHref}>{ctaLabel}</Button>
              {pricesHref ? <TextLink href={pricesHref}>Services &amp; prices</TextLink> : null}
            </div>
            <fieldset className={`${styles.picker} mt-8`}>
              <legend className="mb-2 text-[0.9375rem] font-semibold">Pick a colorway</legend>
              <div className="flex gap-3">
                {ways.map(([first, second], index) => (
                  <label key={index} className={styles.swatch} style={{ background: `linear-gradient(135deg, ${first} 50%, ${second} 50%)` }}>
                    <input type="radio" name="fresh-pair-colorway" data-way={index + 1} defaultChecked={index === 0} />
                    <span className="sr-only">Colorway {index + 1}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </div>

        {/* Phones: the same upper, stood on end. */}
        <div aria-hidden className={`${styles.phoneUpper} lg:hidden`}>
          <Panel
            shape="M0 0 H100 V34 C78 78 58 20 34 44 C20 58 12 80 0 88 Z"
            stitches={["M100 27 C78 70 57 13 33 37 C19 51 11 73 0 81", "M100 22 C78 65 57 8 32 32 C18 46 10 68 0 76"]}
            fill="var(--vamp)"
            thread="var(--on-vamp)"
          />
        </div>
        <div aria-hidden className={`${styles.phoneHeel} lg:hidden`}>
          <Panel shape="M100 0 C70 14 60 60 0 100 H100 Z" stitches={["M100 9 C74 22 66 64 14 100"]} fill="var(--heel)" thread="var(--on-heel)" />
        </div>
      </div>

      <div className={styles.midsole}>
        <div className={`${container} flex flex-wrap items-center justify-between gap-x-10 gap-y-1 py-4 text-[1rem] font-semibold lg:py-5`}>
          {days.length ? (
            <p>
              <TodayLine days={days} timezone={timezone} fallback="Hours below" />
            </p>
          ) : null}
          {street && visitHref ? <TextLink href={visitHref}>{street}</TextLink> : null}
        </div>
      </div>
      <Outsole />
    </section>
  );
}
