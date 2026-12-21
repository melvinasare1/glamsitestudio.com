"use client";

import { useMemo } from "react";
import { formatClock, formatDayShort, zonedParts } from "@glamsite/shared/booking";
import type { Appointment } from "@glamsite/shared/types";
import { cn } from "@/lib/utils";
import { SHORT_STATUS, STATUS_STYLE } from "./status";

/** Height of one hour on the grid, in pixels. */
const HOUR_PX = 56;
/** The grid always shows at least these hours, so a quiet week still looks like a working day. */
const DEFAULT_FIRST_HOUR = 8;
const DEFAULT_LAST_HOUR = 20;
/** Shortest block drawn, in minutes, so a short appointment stays readable. Lanes use it too, so blocks never cover each other. */
const MIN_BLOCK_MINUTES = Math.ceil((22 / HOUR_PX) * 60);

type Placed = {
  item: Appointment;
  start: number;
  end: number;
  lane: number;
  lanes: number;
};

/**
 * Side-by-side lanes for appointments that overlap on one day, so a busy
 * salon with several people working sees every booking rather than a stack.
 */
function placeDay(items: { item: Appointment; start: number; end: number }[]): Placed[] {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end);
  const placed: Placed[] = [];
  let cluster: Placed[] = [];
  let clusterEnd = -1;
  const closeCluster = () => {
    const lanes = Math.max(1, ...cluster.map((entry) => entry.lane + 1));
    for (const entry of cluster) entry.lanes = lanes;
    cluster = [];
  };
  for (const entry of sorted) {
    if (entry.start >= clusterEnd) {
      closeCluster();
      clusterEnd = -1;
    }
    const taken = new Set(cluster.filter((other) => other.end > entry.start).map((other) => other.lane));
    let lane = 0;
    while (taken.has(lane)) lane++;
    const next: Placed = { ...entry, lane, lanes: 1 };
    cluster.push(next);
    placed.push(next);
    clusterEnd = Math.max(clusterEnd, entry.end);
  }
  closeCluster();
  return placed;
}

function hourLabel(hour: number): string {
  const suffix = hour >= 12 && hour < 24 ? "pm" : "am";
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve}${suffix}`;
}

export function WeekCalendar({
  days,
  today,
  timeZone,
  appointments,
  onSelect,
}: {
  days: string[];
  today: string;
  timeZone: string;
  appointments: Appointment[];
  onSelect: (id: string) => void;
}) {
  const { byDay, firstHour, lastHour } = useMemo(() => {
    const map = new Map<string, { item: Appointment; start: number; end: number }[]>();
    let first = DEFAULT_FIRST_HOUR * 60;
    let last = DEFAULT_LAST_HOUR * 60;
    for (const item of appointments) {
      const startParts = zonedParts(new Date(item.startsAt), timeZone);
      const endParts = zonedParts(new Date(item.endsAt), timeZone);
      const start = startParts.minutes;
      // An appointment that runs past midnight is drawn to the end of its first day.
      const end = Math.min(
        24 * 60,
        Math.max(endParts.ymd === startParts.ymd ? endParts.minutes : 24 * 60, start + MIN_BLOCK_MINUTES)
      );
      map.set(startParts.ymd, [...(map.get(startParts.ymd) ?? []), { item, start, end }]);
      first = Math.min(first, start);
      last = Math.max(last, end);
    }
    const placed = new Map<string, Placed[]>();
    for (const [day, items] of map) placed.set(day, placeDay(items));
    return { byDay: placed, firstHour: Math.floor(first / 60), lastHour: Math.min(24, Math.ceil(last / 60)) };
  }, [appointments, timeZone]);

  const hours = Array.from({ length: lastHour - firstHour }, (_, index) => firstHour + index);
  const gridHeight = hours.length * HOUR_PX;
  const top = (minutes: number) => ((minutes - firstHour * 60) / 60) * HOUR_PX;

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[760px]">
        <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b border-black/8 pb-2">
          <div />
          {days.map((day) => (
            <div
              key={day}
              className={cn(
                "text-center text-sm font-semibold",
                day < today && "text-muted-foreground",
                day === today && "text-brand"
              )}
            >
              {formatDayShort(day)}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]">
          <div className="relative" style={{ height: gridHeight }}>
            {hours.map((hour) => (
              <span
                key={hour}
                className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground font-tabular"
                style={{ top: top(hour * 60) }}
              >
                {hour === firstHour ? "" : hourLabel(hour)}
              </span>
            ))}
          </div>
          {days.map((day) => (
            <div
              key={day}
              className={cn("relative border-l border-black/8", day === today && "bg-brand-soft/30")}
              style={{ height: gridHeight }}
            >
              {hours.map((hour) => (
                <div key={hour} className="absolute inset-x-0 border-t border-black/5" style={{ top: top(hour * 60) }} />
              ))}
              {(byDay.get(day) ?? []).map(({ item, start, end, lane, lanes }) => {
                const height = top(end) - top(start);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item.id)}
                    title={`${formatClock(item.startsAt, timeZone)} – ${formatClock(item.endsAt, timeZone)} · ${item.client?.name ?? "Client removed"} · ${item.serviceName}${item.staffName ? ` · ${item.staffName}` : ""} · ${SHORT_STATUS[item.status]}`}
                    className={cn(
                      "absolute overflow-hidden rounded-md border px-1.5 py-1 text-left text-xs leading-tight shadow-sm transition hover:z-10 hover:shadow-md",
                      STATUS_STYLE[item.status],
                      item.status === "cancelled" && "opacity-60"
                    )}
                    style={{
                      top: top(start) + 1,
                      height: height - 2,
                      left: `calc(${(lane / lanes) * 100}% + 2px)`,
                      width: `calc(${100 / lanes}% - 4px)`,
                    }}
                  >
                    <span className="block truncate font-medium">{item.client?.name ?? "Client removed"}</span>
                    {height >= 40 ? (
                      <span className="block truncate opacity-80">
                        {formatClock(item.startsAt, timeZone)} · {item.serviceName}
                      </span>
                    ) : null}
                    {height >= 56 && item.staffName ? <span className="block truncate opacity-80">{item.staffName}</span> : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
