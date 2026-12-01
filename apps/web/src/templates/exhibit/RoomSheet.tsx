"use client";

import { useEffect, useRef, useState } from "react";
import { Block, container, h2, mono, no, quiet } from "./parts";
import styles from "./exhibit.module.css";

export type Room = {
  id: string;
  name: string;
  rows: { id: string; name: string; description: string; duration: string; price: string }[];
};

/** Rooms are lettered like a gallery floor plan: A, B, C… */
function letter(index: number) {
  return String.fromCharCode(65 + (index % 26));
}

/**
 * The price list as an exhibition room sheet. Each category is a room;
 * choosing one re-hangs the whole section: the room's name wipes in and its
 * works rise into place. Full ARIA tabs with arrow keys, Home and End, and
 * `#menu-<category id>` links open a room directly.
 */
export function RoomSheet({
  rooms,
  heading,
  intro,
  bookHref,
  bookLabel,
}: {
  rooms: Room[];
  heading: string;
  intro: string;
  bookHref: string;
  bookLabel: string;
}) {
  const [active, setActive] = useState(0);
  const [changed, setChanged] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const sectionRef = useRef<HTMLElement>(null);

  // #menu-<id> in the address opens that room (on load and when a link is followed).
  useEffect(() => {
    const fromHash = () => {
      const match = window.location.hash.match(/^#menu-(.+)$/);
      if (!match) return;
      const index = rooms.findIndex((room) => room.id === decodeURIComponent(match[1]));
      if (index >= 0) {
        setActive(index);
        setChanged(true);
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [rooms]);

  const choose = (index: number, focus = false) => {
    setActive(index);
    setChanged(true);
    if (focus) tabs.current[index]?.focus();
    // Keep the chosen room in view in the phone's sideways tab row.
    tabs.current[index]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = rooms.length - 1;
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

  const room = rooms[active];

  return (
    <section ref={sectionRef} id="menu" aria-labelledby="menu-title" className="relative bg-[var(--ex-wall)] py-20 md:py-28">
      {/* Anchors for #menu-<id> links: they land on the section, and the hash opens the room. */}
      {rooms.map((item) => (
        <span key={item.id} id={`menu-${item.id}`} className="absolute top-0 scroll-mt-[var(--header)]" aria-hidden />
      ))}

      <div className={`${container} grid gap-6 md:grid-cols-12 md:items-end`}>
        <h2 id="menu-title" className={`${h2} md:col-span-7`}>
          {heading}
        </h2>
        {intro ? <p className={`max-w-[40ch] text-[1.0625rem] leading-relaxed md:col-span-5 ${quiet}`}>{intro}</p> : null}
      </div>

      <div className={`${container} mt-12 md:mt-16`}>
        <div
          role="tablist"
          aria-label="Service rooms"
          onKeyDown={onKeyDown}
          className={`${styles.rail} relative -mx-4 flex gap-x-7 overflow-x-auto border-y border-[var(--ex-rule)] px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:gap-x-10 lg:px-0`}
        >
          {rooms.map((item, index) => {
            const selected = index === active;
            return (
              <button
                key={item.id}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`room-tab-${item.id}`}
                aria-selected={selected}
                aria-controls="room-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(index)}
                className={`${styles.roomTab} flex min-h-14 shrink-0 items-center gap-3 whitespace-nowrap text-[1.0625rem] font-semibold`}
              >
                <span aria-hidden className={`size-2.5 ${selected ? "bg-[var(--ex-show)]" : "bg-transparent"}`} />
                <span className={`${mono} opacity-70`} aria-hidden>
                  {letter(index)}
                </span>
                {item.name}
              </button>
            );
          })}
        </div>

        <div
          key={room.id}
          id="room-panel"
          role="tabpanel"
          aria-labelledby={`room-tab-${room.id}`}
          tabIndex={0}
          className={`${changed ? styles.rehang : ""} grid gap-10 pt-10 md:pt-14 lg:grid-cols-12 lg:gap-x-6`}
        >
          <div className="lg:col-span-4">
            <h3 className={`${styles.vinyl} ${styles.roomTitle} text-[clamp(2.5rem,1.8rem+2.6vw,4.25rem)]`}>{room.name}</h3>
            <p className={`${mono} mt-3 ${quiet}`}>
              Room {letter(active)} · {room.rows.length} {room.rows.length === 1 ? "service" : "services"}
            </p>
            <Block href={bookHref} className="mt-8 hidden w-full max-w-[20rem] lg:flex">
              {bookLabel}
            </Block>
          </div>

          <ol className="border-t border-[var(--ex-ink)] lg:col-span-8">
            {room.rows.map((row, index) => (
              <li
                key={row.id}
                style={{ "--i": index } as React.CSSProperties}
                className={`${styles.row} grid grid-cols-[2.25rem_1fr_auto] gap-x-3 border-b border-[var(--ex-rule)] py-5 sm:grid-cols-[3rem_1fr_7rem_8rem] sm:gap-x-6`}
              >
                <span className={`${mono} pt-1 ${quiet}`} aria-hidden>
                  {letter(active)}
                  {no(index)}
                </span>
                <div className="min-w-0">
                  <p className="text-[1.1875rem] font-semibold leading-snug tracking-[-0.01em]">{row.name}</p>
                  {row.description ? <p className={`mt-1 max-w-[52ch] text-[0.9688rem] leading-relaxed ${quiet}`}>{row.description}</p> : null}
                  <p className={`${mono} mt-2 sm:hidden ${quiet}`}>{row.duration}</p>
                </div>
                <p className={`${mono} hidden pt-1 sm:block ${quiet}`}>{row.duration}</p>
                <p className={`${mono} pt-1 text-right text-[0.9375rem] text-[var(--ex-ink)]`}>{row.price}</p>
              </li>
            ))}
          </ol>

          <Block href={bookHref} className="w-full lg:hidden">
            {bookLabel}
          </Block>
        </div>
      </div>
    </section>
  );
}
