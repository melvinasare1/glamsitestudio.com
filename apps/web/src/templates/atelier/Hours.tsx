"use client";

import { useEffect, useState } from "react";

/**
 * Opening hours with today marked. "Today" is worked out in the browser, in
 * the salon's own time zone, so a cached or pre-built page never marks the
 * wrong day.
 */
export function Hours({
  days,
  timezone,
  className = "",
}: {
  days: { weekday: number; label: string; text: string }[];
  timezone: string;
  className?: string;
}) {
  const [today, setToday] = useState<number | null>(null);

  useEffect(() => {
    try {
      const name = new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        timeZone: timezone || undefined,
      }).format(new Date());
      const order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
      setToday(order.indexOf(name));
    } catch {
      setToday(null);
    }
  }, [timezone]);

  return (
    <dl className={className}>
      {days.map((day) => {
        const isToday = day.weekday === today;
        const closed = day.text === "Closed";
        return (
          <div
            key={day.weekday}
            className={`flex items-baseline justify-between gap-6 border-b border-[var(--at-rule)] py-2.5 ${isToday ? "font-semibold" : ""}`}
          >
            <dt className="flex items-center gap-2">
              {isToday ? <span aria-hidden className="size-2 bg-[var(--at-brand)]" /> : null}
              {day.label}
              {isToday ? <span className="sr-only"> (today)</span> : null}
            </dt>
            <dd className={`tabular-nums ${closed ? "opacity-60" : ""}`}>{day.text}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/**
 * "Open today 10am – 7pm" or "Closed today", in the salon's time zone,
 * worked out in the browser. Renders nothing until it knows the day, so a
 * cached page never shows the wrong one.
 */
export function OpenToday({ days, timezone }: { days: { weekday: number; text: string }[]; timezone: string }) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    try {
      const name = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: timezone || undefined }).format(new Date());
      const order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
      const today = days.find((day) => day.weekday === order.indexOf(name));
      if (!today) return;
      setText(today.text === "Closed" ? "Closed today" : `Open today ${today.text}`);
    } catch {
      setText(null);
    }
  }, [days, timezone]);

  return text ? <>{text}</> : null;
}
