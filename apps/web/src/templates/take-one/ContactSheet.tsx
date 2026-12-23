"use client";

import { useRef, useState } from "react";
import { FrameMarks, Photo, Slug, TextLink, container, h2 } from "./parts";
import styles from "./takeone.module.css";

export type Frame = { image: string; caption: string };

/** The grease-pencil ring an editor draws around the chosen take. */
function PencilRing() {
  return (
    <svg aria-hidden viewBox="0 0 120 90" preserveAspectRatio="none" className={styles.pencil}>
      <path pathLength={1} d="M22 14C48 3 97 4 111 27c12 24-9 50-46 56C31 88 5 74 6 46 7 24 30 9 66 8c20 0 34 4 43 11" />
    </svg>
  );
}

/**
 * The work, as a contact sheet. Every photo is a small frame on the strip;
 * picking one rings it in pencil and puts it on the big monitor. On phones
 * the monitor comes first and the strip slides sideways beneath it.
 */
export function ContactSheet({ heading, items, instagram }: { heading: string; items: Frame[]; instagram: string }) {
  const [index, setIndex] = useState(0);
  const stripRef = useRef<HTMLUListElement>(null);
  const picked = items[index] ?? items[0];
  const many = items.length > 1;

  function show(next: number) {
    const target = (next + items.length) % items.length;
    setIndex(target);
    // Keep the ringed frame in view on the sliding strip, without moving the page.
    const strip = stripRef.current;
    const cell = strip?.children[target] as HTMLElement | undefined;
    if (strip && cell && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: cell.offsetLeft - (strip.clientWidth - cell.clientWidth) / 2 });
    }
  }

  return (
    <section id="work" aria-labelledby="work-title" className={`${styles.room} py-20 md:py-28`}>
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <Slug>Int. Screening room — Night</Slug>
            <h2 id="work-title" className={`${h2} mt-4`}>
              {heading}
            </h2>
          </div>
          {instagram ? <TextLink href={instagram}>More on Instagram</TextLink> : null}
        </div>

        <div className={`mt-10 grid gap-5 md:mt-14 lg:gap-10 ${many ? "lg:grid-cols-12 lg:items-start" : "max-w-[34rem]"}`}>
          <figure className={many ? `${styles.monitor} lg:order-2 lg:col-span-5` : ""}>
            <div className={`${styles.grain} relative aspect-[4/5] overflow-hidden bg-black`}>
              {/* The small frame, already downloaded, stands in while the big one loads. */}
              {many ? <Photo key={`${picked.image}-small`} src={picked.image} alt="" sizes="(min-width: 1024px) 200px, 120px" /> : null}
              <Photo key={picked.image} src={picked.image} alt={picked.caption || `Photo ${index + 1} of ${items.length}`} sizes="(min-width: 1400px) 540px, (min-width: 1024px) 40vw, 100vw" />
              <FrameMarks />
            </div>
            <figcaption className="mt-3 flex min-h-11 items-center justify-between gap-4">
              <span aria-live="polite" className="text-[1.0625rem] font-medium leading-snug">
                {picked.caption || `Photo ${index + 1}`}
              </span>
              {many ? (
                <span className="flex shrink-0 gap-1">
                  <button type="button" onClick={() => show(index - 1)} className={styles.step} aria-label="Previous photo">
                    <svg aria-hidden viewBox="0 0 20 20"><path d="M14 3 5 10l9 7z" /></svg>
                  </button>
                  <button type="button" onClick={() => show(index + 1)} className={styles.step} aria-label="Next photo">
                    <svg aria-hidden viewBox="0 0 20 20"><path d="m6 3 9 7-9 7z" /></svg>
                  </button>
                </span>
              ) : null}
            </figcaption>
          </figure>

          {many ? (
            <ul ref={stripRef} aria-label="All photos" className={`${styles.strip} lg:order-1 lg:col-span-7`} data-few={items.length < 7}>
              {items.map((item, position) => (
                <li key={`${item.image}-${position}`}>
                  <button
                    type="button"
                    onClick={() => show(position)}
                    aria-pressed={position === index}
                    aria-label={`Show ${item.caption || `photo ${position + 1}`}`}
                    className={styles.cell}
                  >
                    <Photo src={item.image} alt="" sizes="(min-width: 1024px) 200px, 120px" />
                    {position === index ? <PencilRing /> : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
