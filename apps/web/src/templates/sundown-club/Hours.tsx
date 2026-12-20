"use client";

import { useEffect, useState } from "react";
import styles from "./sundown.module.css";

export type Day = { weekday: number; label: string; text: string };

const ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Today's weekday (0 = Monday) in the studio's time zone, worked out in the browser. */
function useToday(timezone: string) {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => {
    try {
      const name = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: timezone || undefined }).format(new Date());
      setToday(ORDER.indexOf(name));
    } catch {
      setToday(null);
    }
  }, [timezone]);
  return today;
}

/** The week, today marked with a small persimmon sun. */
export function Hours({ days, timezone, className = "" }: { days: Day[]; timezone: string; className?: string }) {
  const today = useToday(timezone);
  return (
    <dl className={className}>
      {days.map((day) => {
        const isToday = day.weekday === today;
        const closed = day.text === "Closed";
        return (
          <div
            key={day.weekday}
            className={`grid grid-cols-[1fr_auto] items-center gap-6 border-b-2 border-dotted border-[color-mix(in_srgb,currentColor_30%,transparent)] py-2.5 ${isToday ? "font-bold" : ""}`}
          >
            <dt className="flex items-center gap-3">
              <span aria-hidden className={`size-3 rounded-full ${isToday ? styles.today : "bg-transparent"}`} />
              {day.label}
              {isToday ? <span className="sr-only"> (today)</span> : null}
            </dt>
            <dd className={`${styles.tabular} ${closed ? "opacity-70" : ""}`}>{day.text}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/** "Open today · 10am – 6pm" or "Closed today". Shows `fallback` until it knows the day. */
export function TodayLine({ days, timezone, fallback = null }: { days: Day[]; timezone: string; fallback?: React.ReactNode }) {
  const today = useToday(timezone);
  const day = today == null ? null : days.find((item) => item.weekday === today);
  if (!day) return <>{fallback}</>;
  if (day.text === "Closed") return <>Closed today</>;
  return <>Open today · {day.text}</>;
}

/**
 * The motel "vacancy" sign: lit sun yellow when the studio is open today,
 * plain white when it's closed. Hidden until the browser knows the day.
 */
export function OpenSign({ days, timezone, className = "" }: { days: Day[]; timezone: string; className?: string }) {
  const today = useToday(timezone);
  const day = today == null ? null : days.find((item) => item.weekday === today);
  if (!day) return null;
  const open = day.text !== "Closed";
  return (
    <p data-open={open} className={`${styles.openSign} inline-flex flex-wrap items-baseline gap-x-3 rounded-full border-2 border-[var(--sc-navy)] px-5 py-2 ${className}`}>
      <span className={`${styles.sign} text-[1.25rem] uppercase`}>{open ? "Open today" : "Closed today"}</span>
      {open ? <span className={`${styles.tabular} font-semibold`}>{day.text}</span> : null}
    </p>
  );
}
