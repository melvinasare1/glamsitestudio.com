"use client";

import { useEffect, useRef, useState } from "react";
import { Button, TextLink, container, h2 } from "./parts";
import styles from "./lido.module.css";

export type Board = {
  id: string;
  name: string;
  rows: { id: string; name: string; description: string; duration: string; price: string }[];
};

/**
 * The full price list as the café's menu, cream type on the deep plum
 * ground: category tabs with a butter underline that slides to the one
 * chosen, and each service joined to its price by a dotted leader. Full ARIA
 * tabs with arrow keys, Home and End, and `#menu-<category id>` links open a
 * category directly.
 */
export function PriceBoard({
  boards,
  heading,
  intro,
  bookHref,
  bookLabel,
  askHref,
}: {
  boards: Board[];
  askHref: string | null;
  heading: string;
  intro: string;
  bookHref: string;
  bookLabel: string;
}) {
  const [active, setActive] = useState(0);
  const [changed, setChanged] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [line, setLine] = useState<{ left: number; width: number } | null>(null);

  // Slide the underline to the chosen tab, and keep it there when the row reflows.
  useEffect(() => {
    const place = () => {
      const tab = tabs.current[active];
      if (tab) setLine({ left: tab.offsetLeft, width: tab.offsetWidth });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  // #menu-<id> in the address opens that category (on load and when a link is followed).
  useEffect(() => {
    const fromHash = () => {
      const match = window.location.hash.match(/^#menu-(.+)$/);
      if (!match) return;
      const index = boards.findIndex((board) => board.id === decodeURIComponent(match[1]));
      if (index >= 0) {
        setActive(index);
        setChanged(true);
        tabs.current[index]?.scrollIntoView({ block: "nearest", inline: "center" });
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [boards]);

  const choose = (index: number, focus = false) => {
    setActive(index);
    setChanged(true);
    if (focus) tabs.current[index]?.focus();
    tabs.current[index]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = boards.length - 1;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? active === last
          ? 0
          : active + 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? active === 0
            ? last
            : active - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    choose(next, true);
  };

  const board = boards[active];

  return (
    <section id="menu" aria-labelledby="menu-title" className="relative bg-[var(--lido-plum)] py-20 text-[var(--lido-cream)] md:py-32">
      {/* Anchors for #menu-<id> links: they land on the section, and the hash opens the category. */}
      {boards.map((item) => (
        <span key={item.id} id={`menu-${item.id}`} className="absolute top-0 scroll-mt-[var(--header)]" aria-hidden />
      ))}

      <div className={`${container} grid gap-5 md:grid-cols-12 md:items-end md:gap-x-10`}>
        <h2 id="menu-title" className={`${h2} md:col-span-6`}>
          {heading}
        </h2>
        {intro ? <p className="max-w-[46ch] text-[1.0625rem] leading-relaxed opacity-80 md:col-span-5 md:col-start-8">{intro}</p> : null}
      </div>

      <div className={`${container} mt-10 md:mt-14`}>
        <div
          role="tablist"
          aria-label="Service categories"
          onKeyDown={onKeyDown}
          className={`${styles.tabs} relative -mx-5 flex gap-8 overflow-x-auto border-b border-[color-mix(in_srgb,var(--lido-cream)_18%,transparent)] px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:gap-10 lg:px-0`}
        >
          {boards.map((item, index) => {
            const selected = index === active;
            return (
              <button
                key={item.id}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`board-tab-${item.id}`}
                aria-selected={selected}
                aria-controls="board-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(index)}
                className={`${styles.tab} flex min-h-14 shrink-0 items-center whitespace-nowrap text-[1.0313rem] font-semibold`}
              >
                {item.name}
              </button>
            );
          })}
          {line ? (
            <span
              aria-hidden
              className={`${styles.indicator} pointer-events-none absolute bottom-[-1px] left-0 h-[2px] bg-[var(--lido-butter)]`}
              style={{ width: line.width, transform: `translateX(${line.left}px)` }}
            />
          ) : null}
        </div>

        <div
          key={board.id}
          id="board-panel"
          role="tabpanel"
          aria-labelledby={`board-tab-${board.id}`}
          tabIndex={0}
          className={`${changed ? styles.reset : ""} pt-10 md:pt-14`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h3 className={`${styles.serif} text-[clamp(1.9rem,1.5rem+1.4vw,2.75rem)]`}>{board.name}</h3>
            <p className="text-[0.9375rem] opacity-70">
              {board.rows.length} {board.rows.length === 1 ? "service" : "services"}
            </p>
          </div>

          <ul className="mt-6 grid gap-x-16 lg:grid-cols-2">
            {board.rows.map((row, index) => (
              <li
                key={row.id}
                style={{ "--i": index } as React.CSSProperties}
                className={`${styles.row} border-t border-[color-mix(in_srgb,var(--lido-cream)_16%,transparent)] py-5`}
              >
                <div className="flex items-baseline gap-3">
                  <p className="text-[1.125rem] font-semibold leading-snug">{row.name}</p>
                  <span aria-hidden className={styles.leader} />
                  <p className={`${styles.tabular} shrink-0 text-right text-[1.125rem] font-semibold`}>{row.price}</p>
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-6">
                  {row.description ? <p className="max-w-[46ch] text-[0.9688rem] leading-relaxed opacity-70">{row.description}</p> : <span />}
                  {row.duration ? <p className={`${styles.tabular} shrink-0 text-[0.875rem] opacity-70`}>{row.duration}</p> : null}
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Button href={bookHref} tone="butter">
              {bookLabel}
            </Button>
            {askHref ? <TextLink href={askHref}>Not sure what to book? Ask us first</TextLink> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
