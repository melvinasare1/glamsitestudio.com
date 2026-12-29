"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from "./salon.module.css";

/**
 * A row of rooms that scrolls sideways: swipe on phones, arrows on larger
 * screens. The arrows only appear when there is more to see.
 */
export function Rail({ label, header, children }: { label: string; header: React.ReactNode; children: React.ReactNode }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    setCanPrev(list.scrollLeft > 4);
    setCanNext(list.scrollLeft + list.clientWidth < list.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, [update]);

  const scroll = (direction: 1 | -1) => {
    const list = listRef.current;
    if (!list) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: direction * list.clientWidth * 0.9, behavior: reduce ? "auto" : "smooth" });
  };
  const scrolls = canPrev || canNext;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6 px-5 py-12 md:px-8 lg:px-10 lg:py-14">
        <div>{header}</div>
        {scrolls ? (
          <div className="hidden gap-2 md:flex">
            <button type="button" onClick={() => scroll(-1)} disabled={!canPrev} aria-label="Previous reviews" className={`${styles.btn} !px-3`}>
              <ArrowLeft className="size-5" aria-hidden />
            </button>
            <button type="button" onClick={() => scroll(1)} disabled={!canNext} aria-label="More reviews" className={`${styles.btn} !px-3`}>
              <ArrowRight className="size-5" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
      <ul
        ref={listRef}
        aria-label={label}
        tabIndex={scrolls ? 0 : undefined}
        className={`${styles.strip} flex snap-x snap-mandatory overflow-x-auto border-t border-[var(--sl-band-line)] -outline-offset-4`}
      >
        {children}
      </ul>
    </>
  );
}
