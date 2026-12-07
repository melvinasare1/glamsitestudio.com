"use client";

import { useEffect, useState } from "react";
import styles from "./hm.module.css";

export type Day = { weekday: number; label: string; text: string };

const ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Today's weekday (0 = Monday) in the studio's time zone, worked out in the browser. */
function useToday(timezone: string) {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => {
    try {
      const name = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: timezone || undefined }).format(new Date());
      setToday(ORDER.indexOf(name));
    } catch {
      setToday(null);
    }
  }, [timezone]);
  return today;
}

/** "Open today 9am – 8pm" with the candle mark, or "Closed today". Nothing until it knows the day. */
export function OpenToday({ days, timezone, className = "" }: { days: Day[]; timezone: string; className?: string }) {
  const today = useToday(timezone);
  const day = today == null ? null : days.find((item) => item.weekday === today);
  return (
    <p className={`flex min-h-6 items-center gap-3 text-[0.9375rem] ${className}`} aria-live="polite">
      {day ? (
        day.text === "Closed" ? (
          <span className="opacity-75">Closed today</span>
        ) : (
          <>
            <span aria-hidden className={styles.liveDot} />
            <span>
              Open today <span className={`${styles.figures} opacity-80`}>{day.text}</span>
            </span>
          </>
        )
      ) : null}
    </p>
  );
}

/** The week, today marked with the candle. */
export function HoursTable({ days, timezone, className = "" }: { days: Day[]; timezone: string; className?: string }) {
  const today = useToday(timezone);
  return (
    <dl className={className}>
      {days.map((day) => {
        const isToday = day.weekday === today;
        return (
          <div
            key={day.weekday}
            className={`grid grid-cols-[1fr_auto] items-center gap-6 border-b border-[color-mix(in_srgb,currentColor_14%,transparent)] py-3 ${isToday ? "font-semibold" : ""}`}
          >
            <dt className="flex items-center gap-3">
              <span aria-hidden className={isToday ? styles.liveDot : "size-2"} />
              {day.label}
              {isToday ? <span className="sr-only"> (today)</span> : null}
            </dt>
            <dd className={`${styles.figures} ${day.text === "Closed" ? "opacity-60" : ""}`}>{day.text}</dd>
          </div>
        );
      })}
    </dl>
  );
}
