"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./study.module.css";

/**
 * The menu's category names, pinned under the header while the menu is on
 * screen. The one being read is inked in, and on phones the rail scrolls
 * sideways to keep it in view. Plain in-page links, so it works without
 * JavaScript too.
 */
export function CategoryRail({ items }: { items: { id: string; name: string }[] }) {
  const [current, setCurrent] = useState(items[0]?.id ?? "");
  const listRef = useRef<HTMLUListElement>(null);
  const ids = items.map((item) => item.id).join("|");

  useEffect(() => {
    const sheets = ids
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    // The sheet crossing a line a third of the way down the screen is the current one.
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit) setCurrent(hit.target.id);
      },
      { rootMargin: "-33% 0px -66% 0px" },
    );
    sheets.forEach((sheet) => observer.observe(sheet));
    return () => observer.disconnect();
  }, [ids]);

  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>(`a[href="#${CSS.escape(current)}"]`);
    if (!list || !link) return;
    list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2 });
  }, [current]);

  return (
    <nav aria-label="Service categories" className="sticky top-[var(--header)] z-30 bg-[var(--cs-bench)]">
      <ul ref={listRef} className={`${styles.rail} relative mx-auto flex max-w-[1440px] overflow-x-auto px-5 sm:px-8 lg:px-14`}>
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <a href={`#${item.id}`} aria-current={item.id === current ? "true" : undefined} className={styles.railLink}>
              {item.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
