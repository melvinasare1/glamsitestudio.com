"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./sideb.module.css";

type Stop = { id: string; name: string };

/** Where each stop sits around the knob: even steps down the page, on an arc. */
function dial(count: number) {
  const step = 2.75;
  const half = ((count - 1) * step) / 2;
  const radius = Math.max(6.75, half * 1.18);
  // A long list flattens into an oval, so its labels keep their room.
  const reach = Math.min(radius, 7.5);
  return {
    height: Math.max(9.5, half * 2 + step),
    stops: Array.from({ length: count }, (_, index) => {
      const y = index * step - half;
      const x = reach * Math.sqrt(1 - (y / radius) ** 2);
      return { x, y, angle: (Math.atan2(y, x) * 180) / Math.PI };
    }),
  };
}

/**
 * The input selector off an old amplifier, doing a real job: it points at the
 * set of services you are reading, and turns as you scroll. Each label around
 * it is a link that jumps to that set. Phones get the same thing as a tuner:
 * a strip that sticks to the top of the price list, with a needle under the
 * current set. Every price stays on the page either way.
 */
export function Selector({ stops }: { stops: Stop[] }) {
  const [active, setActive] = useState(0);
  const stripRef = useRef<HTMLUListElement>(null);
  const ids = stops.map((stop) => stop.id).join(" ");

  useEffect(() => {
    const sets = ids.split(" ").map((id) => document.getElementById(id));
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let on = 0;
      sets.forEach((set, index) => {
        if (set && set.getBoundingClientRect().top <= line) on = index;
      });
      setActive(on);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  // Keep the current set's label in view on the phone strip.
  useEffect(() => {
    const strip = stripRef.current;
    const item = strip?.children[active] as HTMLElement | undefined;
    if (!strip || !item) return;
    strip.scrollTo({ left: item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2 });
  }, [active]);

  const { height, stops: places } = dial(stops.length);

  return (
    <>
      <nav aria-label="Service categories" className={styles.tuner}>
        <ul ref={stripRef}>
          {stops.map((stop, index) => (
            <li key={stop.id}>
              <a href={`#${stop.id}`} aria-current={index === active ? "true" : undefined}>
                {stop.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Service categories" className={styles.selector} style={{ height: `${height}rem` }}>
        <span aria-hidden className={styles.knob} style={{ "--turn": `${places[active]?.angle ?? 0}deg` } as React.CSSProperties}>
          <span className={styles.pointer} />
        </span>
        <ul>
          {stops.map((stop, index) => (
            <li key={stop.id} style={{ "--x": `${places[index].x}rem`, "--y": `${places[index].y}rem` } as React.CSSProperties}>
              <a href={`#${stop.id}`} aria-current={index === active ? "true" : undefined}>
                {stop.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
