"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Section, container, h2, sectionPad, type Ground } from "./parts";
import styles from "./hm.module.css";
import { capPhoneDensity } from "../media";

export type Highlight = { id: string; name: string; image: string; note: string; href: string };

/**
 * Featured treatments as one lit frame and a list of names. Pointing at a
 * name (or focusing it) brings its photo up in the frame; on phones each
 * name carries its own photo.
 */
export function Treatments({ ground, heading, items }: { ground: Ground; heading: string; items: Highlight[] }) {
  // The frame keeps the last treatment pointed at; names dim only while one is.
  const [shown, setShown] = useState(0);
  const [pointing, setPointing] = useState<number | null>(null);
  const point = (index: number | null) => {
    setPointing(index);
    if (index !== null) setShown(index);
  };
  return (
    <Section id="treatments" ground={ground} labelledBy="hm-treatments-title">
      <div className={`${container} ${sectionPad}`}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-12">
          <div className="relative hidden lg:col-span-5 lg:block">
            <div className="sticky top-24">
              <div className="relative aspect-[4/5] overflow-hidden bg-[var(--hm-oak)]">
              {items.map((item, index) => (
                <Image
                  key={item.id}
                  src={item.image}
                  alt=""
                  fill
                  sizes={capPhoneDensity("(min-width: 1320px) 520px, 40vw")}
                  className={`${styles.photo} object-cover ${index === shown ? "scale-100 opacity-100" : "scale-[1.03] opacity-0"}`}
                />
              ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 lg:pt-6">
            <h2 id="hm-treatments-title" className={h2}>
              {heading}
            </h2>
            <ul onMouseLeave={() => point(null)} className="mt-10 border-t border-[color-mix(in_srgb,currentColor_16%,transparent)] md:mt-14">
              {items.map((item, index) => (
                <li key={item.id} className="border-b border-[color-mix(in_srgb,currentColor_16%,transparent)]">
                  <a
                    href={item.href}
                    onMouseEnter={() => point(index)}
                    onFocus={() => point(index)}
                    onBlur={() => point(null)}
                    className="group grid grid-cols-[5.5rem_1fr_auto] items-center gap-5 py-5 sm:grid-cols-[7rem_1fr_auto] lg:grid-cols-[1fr_auto] lg:py-7"
                  >
                    <span className="relative aspect-[4/5] overflow-hidden bg-[var(--hm-oak)] lg:hidden">
                      <Image src={item.image} alt="" fill sizes="112px" className="object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`${styles.display} block text-[clamp(1.875rem,1.3rem+2.2vw,3.25rem)] leading-[1.02] transition-[opacity,transform] duration-500 ease-out lg:group-hover:translate-x-2 ${
                          pointing === null || pointing === index ? "lg:opacity-100" : "lg:opacity-55"
                        }`}
                      >
                        {item.name}
                      </span>
                      {item.note ? <span className="mt-2 block max-w-[52ch] text-[0.9375rem] leading-relaxed opacity-75">{item.note}</span> : null}
                    </span>
                    <ArrowRight aria-hidden className="size-5 opacity-60 transition-[opacity,transform] duration-300 group-hover:translate-x-1 group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
