"use client";

import { useEffect, useState } from "react";
import styles from "./exhibit.module.css";

type Day = { weekday: number; label: string; text: string };

const ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Today's weekday (0 = Monday) in the salon's time zone, worked out in the browser. */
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

/** The week as a gallery's opening-times table, today marked with a show-colour square. */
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
            className={`grid grid-cols-[1fr_auto] items-baseline gap-6 border-b border-[var(--ex-rule)] py-2.5 ${isToday ? "font-semibold" : ""}`}
          >
            <dt className="flex items-center gap-2.5">
              <span aria-hidden className={`size-2 ${isToday ? "bg-[var(--ex-show)]" : "bg-transparent"}`} />
              {day.label}
              {isToday ? <span className="sr-only"> (today)</span> : null}
            </dt>
            <dd className={`${styles.mono} text-[0.875rem] ${closed ? "opacity-55" : ""}`}>{day.text}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/** "Open today 10am – 7pm" or "Closed today". Renders nothing until it knows the day. */
export function OpenToday({ days, timezone }: { days: Day[]; timezone: string }) {
  const today = useToday(timezone);
  if (today == null) return null;
  const day = days.find((item) => item.weekday === today);
  if (!day) return null;
  return <>{day.text === "Closed" ? "Closed today" : `Open today ${day.text}`}</>;
}
