"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from "./luxe.module.css";

/**
 * The gallery: heading and arrows on one side of the parting, photos sliding
 * out from the other. Swipe on phones, arrows or arrow keys elsewhere. The
 * arrows only appear when there is more to see.
 */
export function Rail({ label, intro, children }: { label: string; intro: React.ReactNode; children: React.ReactNode }) {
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
    list.scrollBy({ left: direction * list.clientWidth * 0.6, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className={styles.gallery}>
      <div className={styles.galleryIntro}>
        {intro}
        {canPrev || canNext ? (
          <div className={styles.arrows}>
            <button type="button" onClick={() => scroll(-1)} aria-label="Previous photos" aria-disabled={!canPrev}>
              <ArrowLeft className="size-5" aria-hidden />
            </button>
            <button type="button" onClick={() => scroll(1)} aria-label="More photos" aria-disabled={!canNext}>
              <ArrowRight className="size-5" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
      {/* Focusable so the keyboard can scroll it. */}
      <ul ref={listRef} aria-label={label} tabIndex={0} className={styles.rail}>
        {children}
      </ul>
    </div>
  );
}
