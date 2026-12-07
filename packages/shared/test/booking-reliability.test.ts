// Reliability cases for the availability engine and the late-payment rules.
// Run with `npm run test:unit`. Database-level conflicts are in supabase/tests/rls.test.mjs.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  CHECKOUT_EXPIRY_MINUTES,
  PAYMENT_HOLD_MINUTES,
  SLOT_HOLDING_STATUSES,
  availableSlots,
  latePaymentDecision,
  pickStaff,
  zonedTimeToInstant,
  type AvailabilityInput,
  type BusyPeriod,
} from "../src/booking.ts";

const LONDON = "Europe/London";
const NOW = new Date("2026-11-02T06:00:00Z");
const MON = "2026-11-02"; // weekday 0

function input(overrides: Partial<AvailabilityInput> = {}): AvailabilityInput {
  return {
    timeZone: LONDON,
    rules: { slotIntervalMinutes: 5, minNoticeMinutes: 0, maxAdvanceDays: 60 },
    service: { durationMinutes: 30, bufferMinutes: 0 },
    staff: [{ staffId: "ama", blocks: [{ weekday: 0, start: "09:00", end: "21:00" }] }],
    busy: [],
    from: MON,
    to: MON,
    now: NOW,
    ...overrides,
  };
}

/** An existing appointment as the booking API passes it: ends at blocked_until (end + its buffer). */
function booked(staffId: string, start: string, durationMinutes: number, bufferMinutes: number): BusyPeriod {
  const startsAt = zonedTimeToInstant(MON, Number(start.slice(0, 2)) * 60 + Number(start.slice(3)), LONDON);
  return {
    staffId,
    startsAt: startsAt.toISOString(),
    endsAt: new Date(startsAt.getTime() + (durationMinutes + bufferMinutes) * 60_000).toISOString(),
  };
}

const offered = (slots: { time: string; staffIds: string[] }[], staffId = "ama") =>
  new Set(slots.filter((slot) => slot.staffIds.includes(staffId)).map((slot) => slot.time));

test("a booked slot disappears for that person (Monday 5pm)", () => {
  const before = offered(availableSlots(input()));
  assert.ok(before.has("17:00"));
  const after = offered(availableSlots(input({ busy: [booked("ama", "17:00", 30, 0)] })));
  assert.ok(!after.has("17:00"));
  assert.ok(after.has("17:30"), "back-to-back is fine with no buffer");
});

test("buffer after an existing 60-minute treatment: 18:05 blocked, 18:15 is the first free time", () => {
  const busy = [booked("ama", "17:00", 60, 15)];
  const times = offered(availableSlots(input({ busy })));
  for (const t of ["17:00", "17:30", "18:00", "18:05", "18:10"]) assert.ok(!times.has(t), `${t} should be blocked`);
  assert.ok(times.has("18:15"));
});

test("the new booking's own buffer must not run into the next appointment", () => {
  // 30 min service + 15 min buffer before an appointment at 17:00: latest start is 16:15.
  const busy = [booked("ama", "17:00", 60, 0)];
  const times = offered(availableSlots(input({ service: { durationMinutes: 30, bufferMinutes: 15 }, busy })));
  assert.ok(times.has("16:15"));
  assert.ok(!times.has("16:20"));
  assert.ok(!times.has("16:30"));
});

test("different durations overlapping are rejected; touching ends are allowed", () => {
  const busy = [booked("ama", "10:00", 90, 0)]; // 10:00–11:30
  const times = offered(availableSlots(input({ service: { durationMinutes: 45, bufferMinutes: 0 }, busy })));
  assert.ok(!times.has("09:30"), "09:30–10:15 overlaps");
  assert.ok(times.has("09:15"), "09:15–10:00 touches");
  assert.ok(!times.has("11:00"));
  assert.ok(times.has("11:30"));
});

test("one person's booking doesn't block another person at the same time", () => {
  const staff = [
    { staffId: "ama", blocks: [{ weekday: 0, start: "09:00", end: "21:00" }] },
    { staffId: "bea", blocks: [{ weekday: 0, start: "09:00", end: "21:00" }] },
  ];
  const slots = availableSlots(input({ staff, busy: [booked("ama", "17:00", 30, 0)] }));
  const five = slots.find((slot) => slot.time === "17:00");
  assert.deepEqual(five?.staffIds, ["bea"]);
});

test("'anyone available' goes to the free person with the fewest bookings, and falls back if they're taken", () => {
  assert.equal(pickStaff(["ama", "bea"], { ama: 3, bea: 1 }), "bea");
  assert.equal(pickStaff(["ama", "bea"], {}), "ama");
  assert.equal(pickStaff([], {}), null);
  // Once both are booked at 17:00, nobody is offered.
  const staff = [
    { staffId: "ama", blocks: [{ weekday: 0, start: "09:00", end: "21:00" }] },
    { staffId: "bea", blocks: [{ weekday: 0, start: "09:00", end: "21:00" }] },
  ];
  const slots = availableSlots(input({ staff, busy: [booked("ama", "17:00", 30, 0), booked("bea", "17:00", 30, 0)] }));
  assert.ok(!slots.some((slot) => slot.time === "17:00"));
});

test("statuses that hold a slot include pending and late, not cancelled", () => {
  assert.deepEqual([...SLOT_HOLDING_STATUSES].sort(), ["confirmed", "late", "pending"]);
});

test("payment hold outlasts the Checkout page, which meets Stripe's 30-minute minimum", () => {
  assert.ok(CHECKOUT_EXPIRY_MINUTES >= 30);
  assert.ok(PAYMENT_HOLD_MINUTES > CHECKOUT_EXPIRY_MINUTES);
});

test("late payment: confirm, reinstate a lapsed hold, refund otherwise, never twice", () => {
  const upcoming = "2026-11-10T10:00:00Z";
  const past = "2026-11-01T10:00:00Z";
  const now = new Date("2026-11-05T10:00:00Z");
  const base = { status: "pending", depositStatus: "pending", cancelledBy: null, startsAt: upcoming };
  assert.equal(latePaymentDecision(base, now), "confirm");
  assert.equal(latePaymentDecision({ ...base, status: "cancelled" }, now), "reinstate");
  assert.equal(latePaymentDecision({ ...base, status: "cancelled", startsAt: past }, now), "refund");
  assert.equal(latePaymentDecision({ ...base, status: "cancelled", cancelledBy: "client" }, now), "refund");
  assert.equal(latePaymentDecision({ ...base, status: "cancelled", cancelledBy: "business" }, now), "refund");
  assert.equal(latePaymentDecision({ ...base, depositStatus: "paid", status: "confirmed" }, now), "skip");
  assert.equal(latePaymentDecision({ ...base, depositStatus: "refunded", status: "cancelled" }, now), "skip");
});

test("daylight saving: US spring-forward and fall-back days keep salon hours on the right instants", () => {
  const NY = "America/New_York";
  // Sun 8 Mar 2026 (spring forward) and Sun 1 Nov 2026 (fall back); Sunday is weekday 6.
  for (const [day, offsetHours] of [
    ["2026-03-08", 4],
    ["2026-11-01", 5],
  ] as const) {
    const slots = availableSlots({
      timeZone: NY,
      rules: { slotIntervalMinutes: 60, minNoticeMinutes: 0, maxAdvanceDays: 365 },
      service: { durationMinutes: 60, bufferMinutes: 0 },
      staff: [{ staffId: "ama", blocks: [{ weekday: 6, start: "09:00", end: "12:00" }] }],
      busy: [],
      from: day,
      to: day,
      now: new Date(`${day}T00:00:00Z`),
    });
    assert.deepEqual(slots.map((slot) => slot.time), ["09:00", "10:00", "11:00"]);
    assert.equal(slots[0].startsAt, `${day}T${String(9 + offsetHours).padStart(2, "0")}:00:00.000Z`);
    assert.equal(slots[0].endsAt, `${day}T${String(10 + offsetHours).padStart(2, "0")}:00:00.000Z`);
  }
});

test("daylight saving: a London shift across the spring-forward gap never offers duplicate instants", () => {
  const slots = availableSlots({
    timeZone: LONDON,
    rules: { slotIntervalMinutes: 30, minNoticeMinutes: 0, maxAdvanceDays: 365 },
    service: { durationMinutes: 30, bufferMinutes: 0 },
    staff: [{ staffId: "ama", blocks: [{ weekday: 6, start: "00:00", end: "04:00" }] }],
    busy: [],
    from: "2026-03-29",
    to: "2026-03-29",
    now: new Date("2026-03-28T00:00:00Z"),
  });
  const instants = slots.map((slot) => slot.startsAt);
  assert.equal(new Set(instants).size, instants.length);
  assert.deepEqual([...instants].sort(), instants);
});
