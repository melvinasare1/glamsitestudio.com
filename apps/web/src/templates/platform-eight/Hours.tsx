"use client";

import { useEffect, useState } from "react";
import styles from "./platform.module.css";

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

/** The week as a timetable; today's row is lit. */
export function Hours({ days, timezone }: { days: Day[]; timezone: string }) {
  const today = useToday(timezone);
  return (
    <dl className="text-[1.125rem]">
      {days.map((day) => {
        const isToday = day.weekday === today;
        return (
          <div key={day.weekday} data-today={isToday} className={styles.day}>
            <dt>
              {day.label}
              {isToday ? <span className="font-normal"> (today)</span> : null}
            </dt>
            <dd className="text-right tabular-nums">{day.text}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/** "Open today, 10am – 6pm" or "Closed today". Shows `fallback` until it knows the day. */
export function TodayLine({ days, timezone, fallback }: { days: Day[]; timezone: string; fallback: string }) {
  const today = useToday(timezone);
  const day = today == null ? null : days.find((item) => item.weekday === today);
  if (!day) return <>{fallback}</>;
  return <>{day.text === "Closed" ? "Closed today" : `Open today, ${day.text}`}</>;
}
