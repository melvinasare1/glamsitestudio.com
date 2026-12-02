"use client";

import { useEffect, useState } from "react";
import { externalProps } from "./parts";
import styles from "./atelier.module.css";

/**
 * Phones only: a booking bar that appears once the hero's own Book button has
 * scrolled away, and steps aside again when the closing booking section or
 * the footer is on screen, so it never doubles up a visible button.
 */
export function BookBar({
  bookHref,
  bookLabel,
  pricesHref,
  watchIds,
}: {
  bookHref: string;
  bookLabel: string;
  pricesHref: string | null;
  /** Sections whose presence on screen hides the bar (hero, close, footer). */
  watchIds: string[];
}) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const visible = new Set<string>();
    const targets = watchIds.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      }
      setShown(visible.size === 0);
    });
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [watchIds]);

  return (
    <div
      data-shown={shown}
      aria-hidden={!shown}
      className={`${styles.bookBar} fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-[var(--at-rule)] bg-[var(--at-paper)] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden`}
    >
      {pricesHref ? (
        <a
          href={pricesHref}
          tabIndex={shown ? 0 : -1}
          className="flex min-h-12 items-center px-2 text-[0.9375rem] font-medium underline underline-offset-4"
        >
          Prices
        </a>
      ) : null}
      <a
        href={bookHref}
        {...externalProps(bookHref)}
        tabIndex={shown ? 0 : -1}
        data-tone="brand"
        className={`${styles.button} flex-1 justify-center`}
      >
        {bookLabel}
      </a>
    </div>
  );
}
