"use client";

import { useEffect, useRef, useState } from "react";
import { pickColors } from "./colorway";
import { Photo, TextLink, container, h2, sampleUrl } from "./parts";
import styles from "./freshpair.module.css";

export type Work = { image: string; caption: string };

const FIRST = 6;

/** Reads a photo's own colors once it is near the screen. Empty until then, or if it can't be read. */
function useColorway(src: string) {
  const ref = useRef<HTMLLIElement>(null);
  const [colors, setColors] = useState<string[]>([]);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let live = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.onload = () => {
          if (!live) return;
          try {
            const canvas = document.createElement("canvas");
            canvas.width = 48;
            canvas.height = 48;
            const context = canvas.getContext("2d", { willReadFrequently: true });
            if (!context) return;
            context.drawImage(image, 0, 0, 48, 48);
            setColors(pickColors(context.getImageData(0, 0, 48, 48).data));
          } catch {
            // A photo the browser won't let us read keeps the page's own colors.
          }
        };
        image.src = sampleUrl(src);
      },
      { rootMargin: "300px" }
    );
    observer.observe(node);
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [src]);
  return { ref, colors };
}

function Pair({ item, index }: { item: Work; index: number }) {
  const { ref, colors } = useColorway(item.image);
  return (
    <li ref={ref} className={styles.pair} style={colors[0] ? ({ "--backing": colors[0] } as React.CSSProperties) : undefined}>
      <figure>
        <div className={styles.pairFrame}>
          <div className={styles.pairPhoto}>
            <Photo src={item.image} alt={item.caption || `Nail set ${index + 1}`} sizes="(min-width: 1024px) 40vw, (min-width: 640px) 48vw, 92vw" />
          </div>
        </div>
        <figcaption className={styles.pairNote}>
          <span className="text-[1.0625rem] font-semibold leading-snug">{item.caption}</span>
          <span aria-hidden className={styles.chips}>
            {[0, 1, 2, 3].map((slot) => (
              <span key={slot} style={colors[slot] ? { background: colors[slot] } : undefined} />
            ))}
          </span>
        </figcaption>
      </figure>
    </li>
  );
}

/**
 * The work. Every set is backed by a panel in its own strongest color, with a
 * strip of swatches read from the photo itself, so whatever an owner uploads
 * arrives with its colorway.
 */
export function Lineup({ heading, items, instagram }: { heading: string; items: Work[]; instagram: string }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, FIRST);

  return (
    <section id="work" aria-labelledby="work-title" className="py-20 md:py-28">
      <div className={container}>
        <div className="grid items-end gap-x-12 gap-y-4 lg:grid-cols-12">
          <h2 id="work-title" className={`${h2} lg:col-span-8`}>
            {heading}
          </h2>
          <p className="max-w-[34ch] text-[1.0625rem] leading-relaxed lg:col-span-4">The swatches beside each set are picked from the photo itself.</p>
        </div>
        <ul className={`${styles.lineup} mt-12 md:mt-16`}>
          {shown.map((item, index) => (
            <Pair key={`${item.image}-${index}`} item={item} index={index} />
          ))}
        </ul>
        {items.length > FIRST || instagram ? (
          <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3">
            {items.length > FIRST ? (
              <button type="button" aria-expanded={all} onClick={() => setAll((value) => !value)} className={styles.btn} data-tone="line">
                {all ? "Show fewer" : `Show all ${items.length} sets`}
              </button>
            ) : null}
            {instagram ? <TextLink href={instagram}>More on Instagram</TextLink> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
