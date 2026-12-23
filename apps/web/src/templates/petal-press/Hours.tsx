"use client";

import { useEffect, useState } from "react";

export type Day = { weekday: number; label: string; text: string };

const ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** The week, with today (in the studio's time zone, worked out in the browser) picked out. */
export function Hours({ days, timezone, className = "" }: { days: Day[]; timezone: string; className?: string }) {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => {
    try {
      setToday(ORDER.indexOf(new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: timezone || undefined }).format(new Date())));
    } catch {
      setToday(null);
    }
  }, [timezone]);

  return (
    <dl className={className}>
      {days.map((day) => {
        const isToday = day.weekday === today;
        return (
          <div key={day.weekday} className={`flex justify-between gap-6 py-1.5 ${isToday ? "font-extrabold" : ""}`}>
            <dt>
              {day.label}
              {isToday ? ", today" : ""}
            </dt>
            <dd className="text-right tabular-nums">{day.text}</dd>
          </div>
        );
      })}
    </dl>
  );
}
