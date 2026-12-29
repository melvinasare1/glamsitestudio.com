import { HeroPhoto } from "../HeroPhoto";
import { longestWord } from "./look";
import { FrontDoor, externalProps, muted, type NavLink } from "./parts";
import styles from "./salon.module.css";
import { Today, type Day } from "./Today";

// The photo's room is taller than it is wide, so a landscape photo is drawn wider than the room it shows in.
const PHOTO_SIZES = "(min-width: 1024px) 65vw, 120vw";

/**
 * The front of the house: the headline's room, the photo's room and the
 * terracotta front door, side by side. Under them, the three things people
 * ask first: when you're open, where you are and what you do.
 */
export function Hero({
  tagline,
  headline,
  subheadline,
  image,
  mobileImage,
  bookHref,
  ctaLabel,
  hours,
  timezone,
  street,
  city,
  visitHref,
  categories,
}: {
  tagline: string;
  headline: string;
  subheadline: string;
  image: string;
  mobileImage: string;
  bookHref: string;
  ctaLabel: string;
  hours: Day[];
  timezone: string;
  street: string;
  city: string;
  visitHref: string | null;
  categories: NavLink[];
}) {
  const hasPhoto = Boolean(image || mobileImage);
  const long = headline.length > 44;
  const desk = [hours.length > 0, Boolean(street || city), categories.length > 0].filter(Boolean).length;

  return (
    <section aria-labelledby="hero-title" className={styles.section}>
      <div
        className={`grid lg:min-h-[clamp(30rem,calc(100svh-17rem),46rem)] ${
          hasPhoto ? "lg:grid-cols-[5fr_5fr_2fr]" : "lg:grid-cols-[9fr_3fr]"
        }`}
      >
        <div className="flex flex-col justify-between gap-6 px-5 pb-8 pt-7 md:px-8 lg:gap-12 lg:px-10 lg:py-10">
          <p className={`max-w-[34ch] ${muted}`}>{tagline}</p>
          <div>
            <div
              className={styles.fit}
              style={
                {
                  "--fit-word": longestWord(headline),
                  "--fit-max": long ? "clamp(2.25rem, 1.6rem + 2.4vw, 3.75rem)" : "clamp(3rem, 1.6rem + 4.6vw, 6rem)",
                } as React.CSSProperties
              }
            >
              <h1 id="hero-title" className={styles.display}>
                {headline}
              </h1>
            </div>
            {subheadline ? <p className="mt-5 max-w-[40ch] text-[1.125rem] leading-relaxed md:text-[1.25rem]">{subheadline}</p> : null}
          </div>
        </div>

        {/* On a phone the photo and the door share one row; from lg they are two rooms of the grid above. */}
        <div
          className={`grid border-t border-[var(--sl-ink)] lg:contents ${
            hasPhoto ? "h-[clamp(20rem,46svh,30rem)] grid-cols-[minmax(0,1fr)_8.75rem] sm:grid-cols-[minmax(0,1fr)_12rem] lg:h-auto" : "h-44"
          }`}
        >
          {hasPhoto ? (
            <div className="relative overflow-hidden border-r border-[var(--sl-ink)] lg:border-x">
              <HeroPhoto
                image={image}
                mobileImage={mobileImage}
                priority
                sizes={PHOTO_SIZES}
                mobileMaxWidth={1023}
                className="object-cover object-center"
              />
            </div>
          ) : null}
          <div className={hasPhoto ? "" : "lg:border-l lg:border-[var(--sl-ink)]"}>
            <FrontDoor href={bookHref} label={ctaLabel} />
          </div>
        </div>
      </div>

      {desk ? (
        <div className={`${styles.rooms} ${desk === 3 ? "grid-cols-2 lg:grid-cols-[2.5fr_2.5fr_7fr]" : desk === 2 ? "sm:grid-cols-2" : ""}`}>
          {hours.length ? (
            <a href={visitHref ?? "#top"} className="group block px-5 py-5 md:px-8 lg:px-10">
              <Today days={hours} timezone={timezone} titleClass={`${styles.title} text-[1.125rem] group-hover:underline underline-offset-4`} />
            </a>
          ) : null}
          {street || city ? (
            <a href={visitHref ?? "#top"} className="group block px-5 py-5 md:px-8 lg:px-10">
              <p className={`${styles.title} text-[1.125rem] underline-offset-4 group-hover:underline`}>{street || city}</p>
              {street && city ? <p className="mt-1">{city}</p> : null}
            </a>
          ) : null}
          {categories.length ? (
            <nav
              aria-label="Services"
              className={`${desk === 3 ? "col-span-2 lg:col-span-1" : ""} flex flex-wrap items-center gap-2 px-5 py-5 md:px-8 lg:px-10`}
            >
              {categories.map((link) => (
                <a key={link.href} href={link.href} {...externalProps(link.href)} className={styles.btn}>
                  {link.label}
                </a>
              ))}
            </nav>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
