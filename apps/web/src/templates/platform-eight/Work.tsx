"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow, Photo, TextLink, container, h2 } from "./parts";
import styles from "./platform.module.css";

/** Frame widths repeat in this rhythm; every frame is the same height. */
const SHAPES = ["3 / 4", "1 / 1", "4 / 5", "4 / 3", "3 / 4", "1 / 1"];

/**
 * The work along one platform: same-height photos of different widths, with
 * one painted line under them and a stop at each. Swipe, scroll or use the
 * arrows.
 */
export function Work({ heading, items, instagram }: { heading: string; items: { image: string; caption: string }[]; instagram: string }) {
  const railRef = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const read = () => setEnds({ start: rail.scrollLeft < 8, end: rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8 });
    read();
    rail.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      rail.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  const move = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.7, behavior: calm ? "auto" : "smooth" });
  };
  const fits = ends.start && ends.end;

  return (
    <section id="work" aria-labelledby="work-title" className={`${styles.ink} overflow-x-clip py-16 md:py-24`}>
      <div className={`${container} flex items-end justify-between gap-6`}>
        <h2 id="work-title" className={h2}>
          {heading}
        </h2>
        {fits ? null : (
          <div className="flex shrink-0 gap-2">
            <button type="button" aria-label="Previous photos" disabled={ends.start} onClick={() => move(-1)} className={styles.step}>
              <Arrow to="left" />
            </button>
            <button type="button" aria-label="Next photos" disabled={ends.end} onClick={() => move(1)} className={styles.step}>
              <Arrow />
            </button>
          </div>
        )}
      </div>
      <ul ref={railRef} tabIndex={0} aria-label="Photos of our work" className={styles.rail}>
        {items.map((item, index) => (
          <li key={`${item.image}-${index}`} className={styles.stop}>
            <div className={styles.frame} style={{ aspectRatio: SHAPES[index % SHAPES.length] }}>
              <Photo src={item.image} alt={item.caption || "Nail work by the studio"} sizes="(min-width: 768px) 560px, 80vw" />
            </div>
            <div className={styles.stopLine} />
            {item.caption ? <p className={styles.caption}>{item.caption}</p> : null}
          </li>
        ))}
      </ul>
      {instagram ? (
        <p className={`${container} mt-6`}>
          <TextLink href={instagram}>More on Instagram</TextLink>
        </p>
      ) : null}
    </section>
  );
}
