"use client";

import { useEffect, useState } from "react";
import styles from "./study.module.css";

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

/** The week, with today painted in. */
export function Hours({ days, timezone, className = "" }: { days: Day[]; timezone: string; className?: string }) {
  const today = useToday(timezone);
  return (
    <dl className={className}>
      {days.map((day) => {
        const isToday = day.weekday === today;
        return (
          <div key={day.weekday} data-today={isToday} className={`${styles.day} flex items-center justify-between gap-6 px-3 py-2.5`}>
            <dt>
              {day.label}
              {isToday ? <span className="sr-only"> (today)</span> : null}
            </dt>
            <dd className={styles.tabular}>{day.text}</dd>
          </div>
        );
      })}
    </dl>
  );
}
