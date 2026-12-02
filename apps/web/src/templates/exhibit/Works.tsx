"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Photo, TextLink, container, h2, mono, no, quiet } from "./parts";
import styles from "./exhibit.module.css";

export type Work = {
  id: string;
  name: string;
  description: string;
  image: string;
  price: string;
  duration: string;
  category: string;
  menuHref: string;
  bookHref: string;
};

/** Frame shapes cycle (widths chosen so every frame fits its wall band) so the hang has rhythm: portrait, landscape, square, tall portrait. */
const FRAMES = [
  { aspect: "aspect-[3/4]", width: "w-[78vw] sm:w-[20rem] lg:w-[22rem]" },
  { aspect: "aspect-[4/3]", width: "w-[86vw] sm:w-[27rem] lg:w-[31rem]" },
  { aspect: "aspect-square", width: "w-[80vw] sm:w-[22rem] lg:w-[25rem]" },
  { aspect: "aspect-[2/3]", width: "w-[70vw] sm:w-[18rem] lg:w-[19rem]" },
];

/**
 * Signature services hung as a row of works on one centre line, the way a
 * gallery hangs a wall, each with its own wall label. The row scrolls
 * sideways (swipe, trackpad, or the arrow buttons).
 */
export function Works({ heading, intro, items }: { heading: string; intro: string; items: Work[] }) {
  const railRef = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const update = () =>
      setEdge({ start: rail.scrollLeft < 8, end: rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8 });
    update();
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      rail.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const move = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section id="services" aria-labelledby="works-title" className="bg-[var(--ex-wall)] py-20 md:py-28">
      <div className={`${container} grid gap-6 md:grid-cols-12 md:items-end`}>
        <h2 id="works-title" className={`${h2} md:col-span-7`}>
          {heading}
        </h2>
        <div className="flex items-end justify-between gap-6 md:col-span-5">
          {intro ? <p className={`max-w-[34ch] text-[1.0625rem] leading-relaxed ${quiet}`}>{intro}</p> : <span />}
          <div className="hidden shrink-0 gap-2 md:flex">
            <button
              type="button"
              onClick={() => move(-1)}
              disabled={edge.start}
              aria-label="Previous services"
              aria-controls="works-rail"
              className="flex size-12 items-center justify-center border border-[var(--ex-ink)] transition-opacity disabled:opacity-25"
            >
              <ArrowLeft className="size-5" strokeWidth={1.75} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              disabled={edge.end}
              aria-label="More services"
              aria-controls="works-rail"
              className="flex size-12 items-center justify-center border border-[var(--ex-ink)] transition-opacity disabled:opacity-25"
            >
              <ArrowRight className="size-5" strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <ul
        id="works-rail"
        ref={railRef}
        tabIndex={0}
        aria-label={`${heading}, scrolls sideways`}
        className={`${styles.rail} relative mt-12 flex items-start gap-6 overflow-x-auto px-4 pb-4 sm:gap-10 sm:px-6 md:mt-16 lg:gap-16 lg:px-10 scroll-px-4 sm:scroll-px-6 lg:scroll-px-10`}
      >
        {items.map((item, index) => {
          const frame = FRAMES[index % FRAMES.length];
          return (
            <li key={item.id} className={`${frame.width} shrink-0`}>
              <figure>
                {/* The wall band: every frame is centred on the same line, labels share one baseline. */}
                <div className="flex h-[106vw] items-center sm:h-[27rem] lg:h-[29.5rem]">
                  <div className={`${styles.frame} relative w-full ${frame.aspect} overflow-hidden bg-[var(--ex-floor)]`}>
                    <Photo src={item.image} alt={item.name} sizes="(min-width: 1024px) 32rem, 86vw" />
                  </div>
                </div>
                <figcaption className="mt-4 grid gap-1.5 text-[0.9375rem] leading-snug">
                  <h3 className="text-[1.375rem] font-semibold leading-tight tracking-[-0.015em]">{item.name}</h3>
                  <p className={`${mono} ${quiet}`}>
                    No. {no(index)}
                    {item.category ? ` · ${item.category}` : ""}
                  </p>
                  {item.description ? <p className={`max-w-[42ch] ${quiet}`}>{item.description}</p> : null}
                  {item.price || item.duration ? (
                    <p className={mono}>{[item.price, item.duration].filter(Boolean).join(" · ")}</p>
                  ) : null}
                  <div className="mt-1 flex flex-wrap gap-x-6">
                    <TextLink href={item.bookHref}>Book</TextLink>
                    {item.menuHref !== item.bookHref ? <TextLink href={item.menuHref}>Full prices</TextLink> : null}
                  </div>
                </figcaption>
              </figure>
            </li>
          );
        })}
        <li aria-hidden className="w-px shrink-0" />
      </ul>
    </section>
  );
}
