"use client";

import { useEffect, useState } from "react";
import styles from "./kiln.module.css";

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

/** The week. Today's row carries a dab of glaze. */
export function Hours({ days, timezone, className = "" }: { days: Day[]; timezone: string; className?: string }) {
  const today = useToday(timezone);
  return (
    <dl className={className}>
      {days.map((day) => {
        const isToday = day.weekday === today;
        return (
          <div key={day.weekday} data-today={isToday} className={`${styles.day} flex items-baseline justify-between gap-6 py-2`}>
            <dt>
              {day.label}
              {isToday ? <span className="sr-only"> (today)</span> : null}
            </dt>
            <dd className="tabular-nums">{day.text}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/** "Open today, 10am – 6pm" or "Closed today". Holds its line until the browser knows the day. */
export function TodayLine({ days, timezone }: { days: Day[]; timezone: string }) {
  const today = useToday(timezone);
  const day = today == null ? null : days.find((item) => item.weekday === today);
  if (!day) return <>&nbsp;</>;
  return day.text === "Closed" ? <>Closed today</> : <>Open today, {day.text}</>;
}
