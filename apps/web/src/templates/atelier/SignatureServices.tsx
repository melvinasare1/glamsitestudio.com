"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Photo, container, h2, label } from "./parts";
import styles from "./atelier.module.css";
import { capPhoneDensity } from "../media";

export type Signature = {
  id: string;
  name: string;
  description: string;
  image: string;
  price: string;
  duration: string;
  /** Where "See prices" goes: this service's category in the menu. */
  menuHref: string;
  category: string;
  /** The category's menu shade, shown as a swatch beside its name. */
  swatch: string;
};

/**
 * What the salon is known for. Wide screens: an index of service names with
 * one large photo that follows the pointer or keyboard focus. Phones: the
 * same index with a small photo beside each name.
 */
export function SignatureServices({ items, heading }: { items: Signature[]; heading: string }) {
  const [active, setActive] = useState(0);
  if (!items.length) return null;

  return (
    <section id="signature" aria-labelledby="signature-title" className="bg-[var(--at-paper)] pb-20 md:pb-28">
      <div className={container}>
        <div className="border-t border-[var(--at-rule)] pt-12 md:pt-16">
          <h2 id="signature-title" className={`${h2} max-w-[14ch]`}>
            {heading}
          </h2>

          <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:gap-12">
            <ol className="lg:col-span-7">
              {items.map((item, index) => (
                <li key={item.id} className="border-b border-[var(--at-rule)] first:border-t">
                  <a
                    href={item.menuHref}
                    onMouseEnter={() => setActive(index)}
                    onFocus={() => setActive(index)}
                    className="group grid grid-cols-[84px_1fr] items-start gap-4 py-5 sm:grid-cols-[112px_1fr] lg:grid-cols-1 lg:py-6"
                  >
                    <span className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--at-clay)] lg:hidden">
                      <Photo src={item.image} alt="" sizes="112px" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span
                        className={`flex items-baseline justify-between gap-4 font-[family-name:var(--at-heading)] text-[1.625rem] leading-[1.05] [font-stretch:var(--at-heading-stretch)] transition-colors duration-200 sm:text-[2rem] lg:text-[2.5rem] ${
                          active === index ? "lg:text-[var(--at-brand-text)]" : ""
                        }`}
                      >
                        <span>{item.name}</span>
                        <ArrowRight
                          className={`hidden size-6 shrink-0 transition-transform duration-300 lg:block ${
                            active === index ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"
                          }`}
                          aria-hidden
                        />
                      </span>
                      {item.description ? (
                        <span className="mt-2 max-w-[44ch] text-[0.9375rem] leading-relaxed text-[color-mix(in_srgb,var(--at-ink)_76%,transparent)]">
                          {item.description}
                        </span>
                      ) : null}
                      <span className={`${label} mt-3 flex flex-wrap items-center gap-x-4 gap-y-1`}>
                        <span>{item.price}</span>
                        {item.duration ? (
                          <span className="text-[color-mix(in_srgb,var(--at-ink)_60%,transparent)]">{item.duration}</span>
                        ) : null}
                        {item.category ? (
                          <span className="flex items-center gap-2 text-[color-mix(in_srgb,var(--at-ink)_60%,transparent)]">
                            <span
                              aria-hidden
                              className="size-2.5 ring-1 ring-[var(--at-rule)]"
                              style={{ backgroundColor: item.swatch }}
                            />
                            {item.category}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>

            <div className="hidden lg:col-span-5 lg:block">
              <div className="sticky top-24 aspect-[4/5] w-full overflow-hidden bg-[var(--at-clay)]">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    data-active={active === index}
                    className={`${styles.signatureImage} absolute inset-0`}
                  >
                    <Photo
                      src={item.image}
                      alt={active === index ? item.name : ""}
                      sizes={capPhoneDensity("(min-width: 1360px) 520px, 38vw")}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
