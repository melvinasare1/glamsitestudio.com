"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Photo, TextLink, container, h2, quiet } from "./parts";
import styles from "./lido.module.css";

export type Signature = {
  id: string;
  name: string;
  description: string;
  image: string;
  /** The featured service, e.g. "Restyle · £72 · 1 hr 15 min". */
  feature: string;
  count: string;
  menuHref: string;
};

/**
 * What the salon is known for, as a list of names in the serif. On desktop
 * pointing at (or tabbing to) one brings its photograph up beside the list.
 * Phones show each service with its own small photograph.
 */
export function Signature({ heading, items, bookHref }: { heading: string; items: Signature[]; bookHref: string }) {
  const [active, setActive] = useState(0);
  const current = items[active] ?? items[0];
  const rule = "border-[color-mix(in_srgb,var(--lido-ink)_14%,transparent)]";

  return (
    <section id="services" aria-labelledby="services-title" className="pb-20 md:pb-32">
      <div className={`${container} border-t ${rule} pt-20 md:pt-28`}>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-7">
            <h2 id="services-title" className={h2}>
              {heading}
            </h2>

            <ul className={`mt-10 border-t ${rule} md:mt-14`}>
              {items.map((item, index) => (
                <li
                  key={item.id}
                  data-active={index === active}
                  className={`${styles.serviceRow} border-b ${rule}`}
                  onMouseEnter={() => setActive(index)}
                >
                  <a
                    href={item.menuHref}
                    onFocus={() => setActive(index)}
                    className="group grid grid-cols-[5rem_1fr] items-center gap-x-5 gap-y-1 py-5 sm:grid-cols-[6.5rem_1fr] lg:grid-cols-[1fr_auto] lg:py-5"
                  >
                    <span className="relative row-span-2 aspect-[4/5] overflow-hidden rounded-[3px] bg-[var(--lido-peach)] lg:hidden">
                      <Photo src={item.image} alt="" sizes="7rem" />
                    </span>
                    <span className={`${styles.serif} ${styles.serviceName} text-[clamp(1.6rem,1.15rem+1.8vw,2.75rem)] leading-[1.1]`}>
                      {item.name}
                    </span>
                    <span className="flex flex-col gap-1 lg:hidden">
                      {item.description ? <span className={`text-[0.9688rem] leading-snug ${quiet}`}>{item.description}</span> : null}
                      <span className="text-[0.9375rem] font-semibold">{item.count}</span>
                    </span>
                    <span className={`hidden items-center gap-2 text-[0.9375rem] lg:flex ${quiet}`}>
                      {item.count}
                      <ArrowRight
                        className="size-[1.1rem] -translate-x-1 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                        strokeWidth={2}
                        aria-hidden
                      />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {current ? (
            <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
              <div className="sticky top-[calc(var(--header)+2rem)]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[var(--lido-peach)]">
                  {items.map((item, index) => (
                    <div key={item.id} aria-hidden={index !== active} className={`${styles.previewImg} absolute inset-0 ${index === active ? "opacity-100" : "opacity-0"}`}>
                      <Photo src={item.image} alt={index === active ? item.name : ""} sizes="30vw" />
                    </div>
                  ))}
                </div>
                <div className="mt-5" aria-live="polite">
                  {current.feature ? <p className="text-[0.9375rem] font-semibold">{current.feature}</p> : null}
                  {current.description ? <p className={`mt-1.5 max-w-[40ch] text-[1rem] leading-relaxed ${quiet}`}>{current.description}</p> : null}
                  <div className="mt-3 flex flex-wrap gap-x-6">
                    <TextLink href={current.menuHref}>See {current.count || "prices"}</TextLink>
                    <TextLink href={bookHref}>Book</TextLink>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
