"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { h2, muted } from "./parts";
import styles from "./salon.module.css";

export type PriceGroup = {
  id: string;
  name: string;
  rows: {
    id: string;
    name: string;
    description: string;
    duration: string;
    price: string;
    /** Where this service is booked, or null when it can't be booked online. */
    href: string | null;
    external: boolean;
  }[];
};

export const groupAnchor = (id: string) => `prices-${id}`;

/**
 * Every price, grouped by category on one page. The category buttons narrow
 * the list; "All" is where it starts, and a link to a category always finds
 * it, because following one clears the filter.
 */
export function PriceList({ heading, intro, groups }: { heading: string; intro: string; groups: PriceGroup[] }) {
  const [active, setActive] = useState("all");
  const listRef = useRef<HTMLDivElement>(null);
  const showTabs = groups.length > 1;
  const visible = groups.filter((group) => active === "all" || group.id === active);
  const count = visible.reduce((sum, group) => sum + group.rows.length, 0);
  const tabs = [{ id: "all", name: "All" }, ...groups.map(({ id, name }) => ({ id, name }))];

  useEffect(() => {
    // Show every category before scrolling to the one that was asked for, in case the filter hides it.
    const reveal = (hash: string) => {
      const id = decodeURIComponent(hash.slice(1));
      if (!groups.some((group) => groupAnchor(group.id) === id)) return;
      flushSync(() => setActive("all"));
      document.getElementById(id)?.scrollIntoView();
    };
    const onHash = () => reveal(window.location.hash);
    // Following the same link twice doesn't change the hash, so the click has to be caught too.
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (link) reveal(link.getAttribute("href") ?? "");
    };
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, [groups]);

  const choose = (id: string) => {
    setActive(id);
    // Deep in a long list, bring the top of the shorter one back into view.
    const list = listRef.current;
    if (list && list.getBoundingClientRect().top < 0) list.scrollIntoView({ behavior: "auto" });
  };

  return (
    <section id="prices" aria-labelledby="prices-title" className={`${styles.section} ${styles.band} ${styles.split} max-lg:!block`}>
      {/* From lg this column stays in view; on a phone only the category buttons do. */}
      <div className="contents lg:block">
        <div className="contents lg:sticky lg:top-[var(--sl-header)] lg:block lg:max-h-[calc(100vh-var(--sl-header))] lg:overflow-y-auto lg:px-10 lg:py-20">
          <div className="px-5 pb-6 pt-14 md:px-8 lg:p-0">
            <h2 id="prices-title" className={h2}>
              {heading}
            </h2>
            {intro ? <p className="mt-4 max-w-[40ch] whitespace-pre-line text-[1.0625rem] leading-relaxed">{intro}</p> : null}
          </div>
          {showTabs ? (
            <div
              role="group"
              aria-label="Show services"
              className={`${styles.strip} sticky top-[var(--sl-header)] z-20 flex gap-2 overflow-x-auto border-b border-[var(--sl-band-line)] bg-[var(--sl-dark)] px-5 py-3 md:px-8 lg:static lg:mt-10 lg:flex-wrap lg:overflow-visible lg:border-0 lg:p-0`}
            >
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={tab.id === active}
                  onClick={() => choose(tab.id)}
                  className={`${styles.btn} shrink-0 max-lg:whitespace-nowrap`}
                >
                  {tab.name}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <div className="min-w-0">
        <p role="status" className="sr-only">
          {active === "all" ? "" : `Showing ${count} ${count === 1 ? "service" : "services"} in ${visible[0]?.name}`}
        </p>
        <div ref={listRef} className="scroll-mt-[calc(var(--sl-header)+4.25rem)] lg:scroll-mt-[var(--sl-header)] px-5 pb-14 md:px-8 lg:px-10 lg:pb-20">
          {visible.map((group) => (
            <div key={group.id} id={groupAnchor(group.id)} className="scroll-mt-[calc(var(--sl-header)+4.25rem)] lg:scroll-mt-[var(--sl-header)] pt-10 lg:pt-20">
              {showTabs ? <h3 className={`${styles.title} pb-3 text-[1.625rem] md:text-[2rem]`}>{group.name}</h3> : null}
              <ul>
                {group.rows.map((row) => (
                  <li
                    key={row.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 border-t border-[var(--sl-line)] py-4 md:grid-cols-[minmax(0,1fr)_7rem_7.5rem_5.5rem]"
                  >
                    <p className={`self-start text-[1.125rem] font-semibold leading-snug ${row.description ? "md:self-end" : "md:row-span-2 md:self-center"}`}>{row.name}</p>
                    <p className="max-w-[8.5rem] self-start text-right text-[1.125rem] font-semibold tabular-nums leading-snug md:col-start-3 md:row-span-2 md:row-start-1 md:self-center">
                      {row.price}
                    </p>
                    {row.description ? (
                      <p className={`col-span-2 mt-1 max-w-[52ch] text-[0.9375rem] leading-relaxed md:col-span-1 md:col-start-1 md:row-start-2 ${muted}`}>
                        {row.description}
                      </p>
                    ) : null}
                    <p className={`tabular-nums md:col-start-2 md:row-span-2 md:row-start-1 ${muted}`}>{row.duration}</p>
                    {row.href ? (
                      <a
                        href={row.href}
                        {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        aria-label={`Book ${row.name}${row.external ? " (opens in a new tab)" : ""}`}
                        className={`${styles.btn} mt-2 justify-self-end md:col-start-4 md:row-span-2 md:row-start-1 md:mt-0`}
                      >
                        Book
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
