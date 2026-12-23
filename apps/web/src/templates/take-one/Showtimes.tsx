"use client";

import { useEffect, useState } from "react";
import styles from "./takeone.module.css";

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

/** Opening hours like a cinema's showtimes: the week across the screen, today lit. A plain list on phones. */
export function Showtimes({ days, timezone }: { days: Day[]; timezone: string }) {
  const today = useToday(timezone);
  return (
    <dl className={styles.showtimes}>
      {days.map((day) => (
        <div key={day.weekday} data-today={day.weekday === today} data-closed={day.text === "Closed"}>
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

/** "Open today, 10am – 7pm" or "Closed today". Shows `fallback` until it knows the day. */
export function TodayLine({ days, timezone, fallback = null }: { days: Day[]; timezone: string; fallback?: React.ReactNode }) {
  const today = useToday(timezone);
  const day = today == null ? null : days.find((item) => item.weekday === today);
  if (!day) return <>{fallback}</>;
  return <>{day.text === "Closed" ? "Closed today" : `Open today, ${day.text}`}</>;
}
