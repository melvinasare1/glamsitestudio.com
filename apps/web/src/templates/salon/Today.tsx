"use client";

import { useEffect, useState } from "react";

export type Day = { weekday: number; label: string; text: string };

const ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Today's place in the week where the business is, worked out in the browser so a cached page is never a day behind. */
function useToday(timezone: string): number | null {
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

/** "Open today" and the hours, or the next day the business opens. */
export function Today({ days, timezone, titleClass }: { days: Day[]; timezone: string; titleClass: string }) {
  const today = useToday(timezone);
  const ordered = days.map((day) => ({ ...day, index: ORDER.indexOf(day.label) }));
  const now = ordered.find((day) => day.index === today);
  const open = now && now.text !== "Closed" ? now : null;
  const next =
    today === null || open
      ? null
      : (Array.from({ length: 6 }, (_, step) => ordered.find((day) => day.index === (today + step + 1) % 7)).find(
          (day) => day && day.text !== "Closed"
        ) ?? null);

  return (
    <>
      <p className={titleClass}>{open ? "Open today" : today === null ? "Opening hours" : "Closed today"}</p>
      <p className="mt-1 tabular-nums">{open ? open.text : next ? `Open ${next.label}, ${next.text}` : "See the full week"}</p>
    </>
  );
}

/** The week, with today picked out. */
export function Hours({ days, timezone, className = "" }: { days: Day[]; timezone: string; className?: string }) {
  const today = useToday(timezone);
  return (
    <dl className={className}>
      {days.map((day) => {
        const isToday = ORDER.indexOf(day.label) === today;
        return (
          <div
            key={day.weekday}
            className={`flex justify-between gap-6 border-b border-[var(--sl-line)] py-2.5 ${isToday ? "font-bold" : ""}`}
          >
            <dt>
              {day.label}
              {isToday ? ", today" : ""}
            </dt>
            <dd className={`text-right tabular-nums ${day.text === "Closed" ? "text-[var(--sl-muted)]" : ""}`}>{day.text}</dd>
          </div>
        );
      })}
    </dl>
  );
}
