import { ArrowDown } from "lucide-react";
import { Awning, Button, Kicker, Photo, container } from "./parts";
import styles from "./sundown.module.css";
import { capPhoneDensity } from "../media";

export type DirectoryItem = { href: string; label: string; detail: React.ReactNode };

/**
 * The resort sign. A striped cabana awning hangs over a sun-yellow ground;
 * the headline is set huge in the sign face beside the best photo, framed in
 * a tall arch with the sun setting behind it and the pool's waterline at its
 * foot. Under it, a directory of plates points to the menu, the crew and
 * today's hours, like the signpost at a resort's front gate.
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
  directory,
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
  directory: DirectoryItem[];
}) {
  const photo = image || mobileImage;
  const tones = ["bg-[var(--sc-chalk)] text-[var(--sc-navy)]", "bg-[var(--sc-persimmon)] text-[var(--sc-on-persimmon)]", "bg-[var(--sc-pool)] text-[var(--sc-on-pool)]", "bg-[var(--sc-navy)] text-[var(--sc-chalk)]"];

  return (
    <section id="top" aria-labelledby="hero-title" className="relative bg-[var(--sc-sun)] text-[var(--sc-on-sun)]">
      <Awning />
      <div className={`${container} pb-14 pt-8 md:pb-20 md:pt-12`}>
        <div className={`grid items-center gap-10 ${photo ? "lg:grid-cols-12 lg:gap-x-12" : ""}`}>
          <div className={photo ? "lg:col-span-7" : "max-w-[60rem]"}>
            {tagline ? <Kicker className="bg-[var(--sc-navy)] text-[var(--sc-chalk)]">{tagline}</Kicker> : null}
            <h1 id="hero-title" className={`${styles.sign} mt-6 text-[clamp(3rem,1.4rem+6.4vw,7rem)] !leading-[0.92]`}>
              {headline}
            </h1>
            {subheadline ? <p className="mt-6 max-w-[34rem] text-[1.1875rem] leading-[1.55] md:text-[1.3125rem]">{subheadline}</p> : null}
            <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
              <Button href={bookHref} tone="navy">
                {ctaLabel}
              </Button>
              {pricesHref ? (
                <Button href={pricesHref} tone="chalk" arrow={false}>
                  See the menu
                  <ArrowDown className="size-[1.1rem]" strokeWidth={2.5} aria-hidden />
                </Button>
              ) : null}
            </div>
          </div>

          {photo ? (
            <div className="relative mx-auto w-full max-w-[26rem] lg:col-span-5 lg:max-w-none">
              <div aria-hidden className={`${styles.sun} absolute bg-[var(--sc-persimmon)] -right-6 -top-6 size-40 sm:-right-10 sm:size-56 lg:-right-8 lg:-top-10 lg:size-64`} />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-full border-2 border-[var(--sc-navy)] bg-[var(--sc-pool)]">
                {image ? (
                  <Photo
                    src={image}
                    alt={`Nails by ${name}`}
                    sizes={capPhoneDensity("(min-width: 1320px) 520px, (min-width: 1024px) 40vw, (min-width: 640px) 26rem, 90vw")}
                    priority
                    className={mobileImage ? "hidden md:block" : ""}
                  />
                ) : null}
                {mobileImage ? (
                  <Photo src={mobileImage} alt={`Nails by ${name}`} sizes="90vw" priority className={image ? "md:hidden" : ""} />
                ) : null}
              </div>
              <div aria-hidden className={`${styles.waterline} border-x-2 border-b-2 border-[var(--sc-navy)]`} />
            </div>
          ) : null}
        </div>

        {directory.length ? (
          <nav aria-label="Directory" className="mt-12 md:mt-16">
            <p className={`${styles.script} text-[1.75rem]`}>This way to…</p>
            <ul className={`mt-3 grid gap-4 sm:grid-cols-2 ${directory.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
              {directory.map((item, index) => (
                <li key={item.href}>
                  <a href={item.href} className={`${styles.plate} h-full ${tones[index % tones.length]}`}>
                    <span className={`${styles.sign} text-[1.375rem]`}>{item.label}</span>
                    <ArrowDown aria-hidden className={`${styles.plateArrow} row-span-2 size-6`} strokeWidth={2.5} />
                    <span className="text-[0.9375rem] font-medium opacity-90">{item.detail}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </section>
  );
}
