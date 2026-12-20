/* eslint-disable @next/next/no-img-element -- photos carry their own srcset (see photoSources) */
import { Button, Photo, TextLink, container, photoSources, quiet, type Department } from "./parts";
import styles from "./ca.module.css";

/**
 * The cover. A folio line (the owner's tagline and today's hours), the
 * business name set as the nameplate across the full measure, then the
 * cover photo on its offset spot plate beside the cover lines: the
 * headline, the deck, the Book button and the contents, which double as the
 * page's navigation.
 */
export function Cover({
  name,
  tagline,
  headline,
  subheadline,
  image,
  mobileImage,
  bookHref,
  ctaLabel,
  pricesHref,
  today,
  contents,
}: {
  name: string;
  tagline: string;
  headline: string;
  subheadline: string;
  image: string;
  mobileImage: string;
  bookHref: string;
  ctaLabel: string;
  pricesHref: string | null;
  today: React.ReactNode;
  contents: Department[];
}) {
  const chars = Math.max(6, Math.min(name.trim().length, 28));
  const photo = image || mobileImage;

  return (
    <section id="top" aria-labelledby="cover-title" className={`${styles.cover} ${styles.dots}`}>
      <div className={`${container} pt-4 md:pt-6`}>
        <div className={`${styles.kicker} flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-3 !text-[0.875rem] sm:!text-[0.9375rem]`}>
          <p>{tagline}</p>
          {today ? <p className={styles.tabular}>{today}</p> : null}
        </div>
        <div aria-hidden className={styles.doubleRule} />

        {/* The nameplate. The page's h1 is the headline below; the name is the masthead. */}
        <p
          aria-hidden
          className={`${styles.nameplate} pb-1 pt-3 md:pt-4`}
          style={{ "--chars": chars } as React.CSSProperties}
        >
          {name}
        </p>
        <div aria-hidden className={styles.doubleRule} />
      </div>

      <div className={`${container} grid gap-x-12 gap-y-8 pb-16 pt-8 md:pb-24 md:pt-10 lg:grid-cols-12`}>
        {photo ? (
          <div className="lg:order-2 lg:col-span-7">
            <div className={`${styles.plate} mr-[10px] lg:mr-[16px] lg:h-[calc(100%-16px)]`}>
              <div className={`${styles.frame} aspect-[4/5] sm:aspect-[3/2] lg:aspect-auto lg:h-full lg:min-h-[34rem]`}>
                {mobileImage && image ? (
                  <picture>
                    <source media="(max-width: 639px)" {...photoSources(mobileImage, "100vw", true)} />
                    <img
                      {...photoSources(image, "(min-width: 1024px) 56vw, 100vw", true)}
                      alt={`Cover photo, ${name}`}
                      fetchPriority="high"
                      style={{ objectPosition: "50% 30%" }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </picture>
                ) : (
                  <Photo src={photo} alt={`Cover photo, ${name}`} sizes="(min-width: 1024px) 56vw, 100vw" priority position="50% 30%" />
                )}
              </div>
            </div>
          </div>
        ) : null}

        <div className={`flex flex-col lg:order-1 ${photo ? "lg:col-span-5" : "lg:col-span-8"}`}>
          <h1 id="cover-title" className={`${styles.display} text-[clamp(2.75rem,1.9rem+3.2vw,5rem)] !font-extrabold`}>
            {headline}
          </h1>
          {subheadline ? (
            <p className={`${styles.text} mt-5 max-w-[38ch] text-[1.25rem] italic leading-[1.45] md:text-[1.375rem]`}>{subheadline}</p>
          ) : null}
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button href={bookHref}>{ctaLabel}</Button>
            {pricesHref ? <TextLink href={pricesHref}>See services &amp; prices</TextLink> : null}
          </div>

          {contents.length ? (
            <nav aria-label="In this issue" className="mt-10 lg:mt-auto lg:pt-12">
              <p className={styles.kicker}>In this issue</p>
              <ol className="mt-2 border-t-2 border-[var(--ca-ink)]">
                {contents.map((item) => (
                  <li key={item.id} className={`border-b ${styles.rule}`}>
                    <a
                      href={`#${item.id}`}
                      className={`${styles.contentsItem} grid min-h-12 grid-cols-[2.5rem_1fr] items-baseline gap-x-3 py-2.5`}
                    >
                      <span className={`${styles.display} ${styles.contentsNumber} ${styles.tabular} text-[1.375rem] !font-black`}>
                        {item.number}
                      </span>
                      <span className="min-w-0">
                        <span className={`${styles.kicker} ${styles.contentsTitle} !text-[1.0625rem]`}>{item.department}</span>
                        <span className={`${styles.text} ${quiet} ml-2 text-[1rem] italic`}>{item.title}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
        </div>
      </div>
    </section>
  );
}
