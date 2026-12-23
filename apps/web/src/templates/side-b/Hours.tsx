"use client";

import { useEffect, useState } from "react";
import styles from "./sideb.module.css";

export type Day = { weekday: number; label: string; text: string };

const ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Today's weekday (0 = Monday) in the salon's time zone, worked out in the browser. */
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

/** The week, with today in full strength. */
export function Hours({ days, timezone }: { days: Day[]; timezone: string }) {
  const today = useToday(timezone);
  return (
    <dl>
      {days.map((day) => (
        <div key={day.weekday} data-today={day.weekday === today} className={styles.day}>
          <dt>
            {day.label}
            {day.weekday === today ? <span className="sr-only"> (today)</span> : null}
          </dt>
          <dd>{day.text}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The power lamp: lit when the salon opens today, dark when it doesn't.
 * Keeps its line height while the browser works out the day, so nothing jumps.
 */
export function TodayLamp({ days, timezone, className = "" }: { days: Day[]; timezone: string; className?: string }) {
  const today = useToday(timezone);
  const day = today == null ? null : days.find((item) => item.weekday === today);
  const open = Boolean(day) && day?.text !== "Closed";
  return (
    <p className={`flex min-h-6 items-center gap-3 text-[1rem] font-medium ${className}`}>
      {day ? (
        <>
          <span aria-hidden data-on={open} className={styles.lamp} />
          {open ? `Open today, ${day.text}` : "Closed today"}
        </>
      ) : null}
    </p>
  );
}
