"use client";

import { useEffect, useState } from "react";
import styles from "./freshpair.module.css";

export type Day = { weekday: number; label: string; text: string };

const ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Today's weekday (0 = Monday) in the studio's time zone, worked out in the browser. */
function useToday(timezone: string) {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => {
    try {
      setToday(ORDER.indexOf(new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: timezone || undefined }).format(new Date())));
    } catch {
      setToday(null);
    }
  }, [timezone]);
  return today;
}

/** The week as a size run: one box per day, today's filled in. */
export function SizeRun({ days, timezone }: { days: Day[]; timezone: string }) {
  const today = useToday(timezone);
  return (
    <dl className={styles.sizeRun}>
      {days.map((day) => (
        <div key={day.weekday} data-today={day.weekday === today}>
          <dt className={styles.mold}>
            <span aria-hidden>{day.label.slice(0, 3)}</span>
            <span className="sr-only">
              {day.label}
              {day.weekday === today ? " (today)" : ""}
            </span>
          </dt>
          <dd>
            {day.text.split(", ").map((slot) => (
              <span key={slot} className="block">
                {slot}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** "Open today, 10am – 6pm" or "Closed today". Shows `fallback` until it knows the day. */
export function TodayLine({ days, timezone, fallback }: { days: Day[]; timezone: string; fallback: string }) {
  const today = useToday(timezone);
  const day = days.find((item) => item.weekday === today);
  if (!day) return <>{fallback}</>;
  return <>{day.text === "Closed" ? "Closed today" : `Open today, ${day.text}`}</>;
}
