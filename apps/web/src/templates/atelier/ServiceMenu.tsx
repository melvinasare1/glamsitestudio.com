"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, container, h2, label } from "./parts";
import styles from "./atelier.module.css";

export type MenuGroup = {
  id: string;
  name: string;
  /** The category's shade: the menu's ground while it's open. */
  shade: { bg: string; fg: string; dark: boolean };
  rows: {
    id: string;
    name: string;
    description: string;
    duration: string;
    price: string;
  }[];
};

/**
 * The full price list as a shade chart. Each category is a tab with its own
 * swatch; choosing one turns the whole menu to that shade. Tabs follow the
 * ARIA tabs pattern (arrow keys, Home, End) and `#menu-<category>` links
 * open a category directly.
 */
export function ServiceMenu({
  groups,
  heading,
  intro,
  bookHref,
  bookLabel,
}: {
  groups: MenuGroup[];
  heading: string;
  intro: string;
  bookHref: string;
  bookLabel: string;
}) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const group = groups[active] ?? groups[0];

  const openFromHash = useCallback(() => {
    const match = groups.findIndex((item) => window.location.hash === `#menu-${item.id}`);
    if (match >= 0) setActive(match);
  }, [groups]);

  useEffect(() => {
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [openFromHash]);

  // Keep the chosen tab in view in the scrolling tab row on phones. Scrolls
  // the row only, never the page.
  useEffect(() => {
    const tab = tabRefs.current[active];
    const row = tab?.parentElement;
    if (!tab || !row || row.scrollWidth <= row.clientWidth) return;
    const left = tab.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft;
    if (left < row.scrollLeft || left + tab.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: Math.max(0, left - 16), behavior: "smooth" });
    }
  }, [active]);

  if (!group) return null;

  function onKeyDown(event: React.KeyboardEvent) {
    const last = groups.length - 1;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? (active + 1) % groups.length
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? (active - 1 + groups.length) % groups.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next == null) return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  const rule = "border-[color-mix(in_srgb,currentColor_22%,transparent)]";

  return (
    <section
      id="menu"
      aria-labelledby="menu-title"
      className={`${styles.menu} py-20 md:py-28`}
      style={{ backgroundColor: group.shade.bg, color: group.shade.fg }}
    >
      <div className={`${container} lg:grid lg:grid-cols-12 lg:gap-12`}>
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 id="menu-title" className={h2}>
              {heading}
            </h2>
            {intro ? <p className="mt-5 max-w-[38ch] text-[1rem] leading-relaxed opacity-85">{intro}</p> : null}

            <div
              role="tablist"
              aria-label="Service categories"
              aria-orientation="vertical"
              onKeyDown={onKeyDown}
              className={`${styles.tabList} -mx-4 mt-10 flex gap-1 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0`}
            >
              {groups.map((item, index) => {
                const selected = index === active;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    id={`menu-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="menu-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(index)}
                    className={`${styles.tab} ${label} flex min-h-12 shrink-0 scroll-mt-28 items-center gap-3 whitespace-nowrap border-b-2 px-3 text-left lg:border-b lg:px-0 lg:py-4 ${
                      selected
                        ? "border-current opacity-100"
                        : `${rule} opacity-70 hover:opacity-100 lg:border-[color-mix(in_srgb,currentColor_22%,transparent)]`
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`${styles.swatch} size-3 shrink-0 ring-1 ring-[color-mix(in_srgb,currentColor_45%,transparent)]`}
                      style={{ backgroundColor: item.shade.bg }}
                    />
                    <span>{item.name}</span>
                    <span className="ml-auto hidden pl-4 tabular-nums opacity-60 lg:inline">{item.rows.length}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div
          id="menu-panel"
          role="tabpanel"
          aria-labelledby={`menu-${group.id}`}
          className="mt-10 lg:col-span-8 lg:mt-0"
        >
          <h3 className="sr-only">{group.name}</h3>
          <ul key={group.id} className={`${styles.panelIn} border-t ${rule}`}>
            {group.rows.map((row, index) => (
              <li
                key={row.id}
                style={{ "--i": index } as React.CSSProperties}
                className={`grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-b py-5 md:py-6 ${rule}`}
              >
                <p className="font-[family-name:var(--at-heading)] text-[1.375rem] leading-[1.15] [font-stretch:var(--at-heading-stretch)] md:text-[1.625rem]">
                  {row.name}
                </p>
                <p className="text-right font-[family-name:var(--at-font-sans)] text-[1.0625rem] font-semibold tabular-nums [font-stretch:85%] md:text-[1.1875rem]">
                  {row.price}
                </p>
                <p className="max-w-[52ch] text-[0.9375rem] leading-relaxed opacity-80">{row.description}</p>
                <p className={`${label} self-start whitespace-nowrap text-right opacity-75`}>{row.duration}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[40ch] text-[0.9375rem] opacity-80">
              Not sure which to choose? Book a consultation and we&apos;ll plan it with you.
            </p>
            <Button href={bookHref} tone={group.shade.dark ? "light" : "ink"} className="justify-center">
              {bookLabel}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
