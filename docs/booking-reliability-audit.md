# Booking reliability audit (7 Dec 2026)

Branch `booking-reliability-audit`, cut from `origin/main` at `3f27e69`.
Nothing was applied to staging or production.

**Verified** means I traced it in code and, where noted, a test runs it.
**Assumed** means I believe it from reading the code or the Stripe docs but
haven't run it.

## Stage 1: what I found

### How booking works today

1. The booking page (`apps/web/src/components/booking/BookingFlow.tsx`) calls
   `GET /api/booking/slots` with `cache: "no-store"`. It does this each time
   the service, staff member or date page changes, and again after a 409
   `slot_taken`. The route is `force-dynamic` and sends `Cache-Control: no-store`.
2. `getSlots` (`apps/web/src/lib/booking.ts`) first expires abandoned payment
   holds (`expirePendingPayments`). It then loads the live appointments and
   time off for the date range (`search`) and runs the shared engine
   `availableSlots` (`packages/shared/src/booking.ts`).
3. `POST /api/booking/book` → `createBooking` runs the same engine again for
   the requested day. It inserts one row per candidate staff member until one
   insert succeeds. A failed insert with `23P01` (the exclusion constraint)
   moves on to the next candidate. If none succeed, it returns 409.
4. The database guard is `appointments_no_double_booking`, an exclusion
   constraint in `supabase/migrations/20261014090000_baseline.sql:319`:
   `staff_id =` and `tstzrange(starts_at, ends_at) &&`, where the status is
   `pending` or `confirmed`.
5. Deposits: the appointment is inserted as `pending`/`deposit pending` and
   the client goes to Stripe Checkout on the salon's connected account. On
   `checkout.session.completed` (the webhook) or the success page,
   `confirmBookingPayment` marks the appointment paid and confirmed.
6. Clients cancel through `POST /api/booking/cancel` → `cancelByToken`.
   Owners cancel or change status with `setAppointmentStatus` and add bookings
   with `createManualAppointment` (`apps/dashboard/src/app/(owner)/appointments/actions.ts`).

### Findings

| # | Area | Finding | Status |
|---|------|---------|--------|
| 1 | Double booking | The same person can't hold two overlapping `pending`/`confirmed` appointments: the DB exclusion constraint enforces it. Existing test: `rls.test.mjs` "double booking the same stylist is rejected". Postgres serialises exclusion checks across transactions, so two simultaneous inserts can't both commit. | Working correctly |
| 2 | Double booking | Different staff members can overlap, because the constraint is per `staff_id`. | Working correctly (no test before this branch) |
| 3 | **Buffers** | The engine adds each appointment's service buffer (`search` adds `services.buffer_minutes` to `ends_at`). **The DB constraint uses the bare `[starts_at, ends_at)` and knows nothing about buffers.** Two concurrent bookings, a manual booking, or a status restore (`late`/`cancelled` → `confirmed`) can therefore land inside a buffer. Example: Treatment A 17:00–18:00 with a 15-minute buffer; a concurrent request for 18:05 passes both app checks and the DB accepts it. The engine also reads the *current* buffer from `services`, so editing a service later changes the protection on existing bookings. | **Defective** |
| 4 | Statuses | `late` ("running late") does **not** hold the slot. It's missing from both `ACTIVE_STATUSES` and the constraint. Once an owner marks a client late, someone else can book over that appointment. | **Defective** |
| 5 | **Abandoned payments** | `expirePendingPayments` only cancels rows where `stripe_payment_intent_id is not null`. With the Stripe API version this repo uses (`2026-11-18`), a Checkout Session's `payment_intent` stays null until the client pays (lazy creation since API 2022-08-01). The column is written from `session.payment_intent` straight after creation, so it stays null and **abandoned bookings are never released: the slot stays blocked forever.** The Checkout Session also has no `expires_at`, so Stripe keeps it payable for 24 hours, long after the 15-minute hold. | **Defective** (Assumed from Stripe's documented behaviour; the null write is verified in code) |
| 6 | **Late payment** | `confirmBookingPayment` for a `cancelled` row: (a) it reinstates the appointment even when the **client or owner** cancelled it (it doesn't check `cancelled_by`). (b) Its conflict check ignores buffers and uses `.maybeSingle()`, which returns no data when there are two or more conflicts. If the following update then hits `23P01`, the function **logs and returns without refunding**: the client has paid and has no appointment. (c) A refund is never recorded on the appointment, so every webhook retry or page reload tries to refund again. | **Defective** |
| 7 | Payment idempotency | A repeat confirmation for an already-paid appointment returns early. The `stripe_payment_intent_id` column is unique. Webhook signatures are verified against both secrets. | Working correctly |
| 8 | Client cancel | It refunds first and only then claims the row with a conditional update. Two simultaneous cancel requests can both call Stripe; the second refund fails and is logged. Both requests also send emails, so the client and owner get duplicates. The automatic refund isn't logged in `appointment_deposit_events`, unlike owner refunds. Repeat cancels return ok, and the notice window is enforced (`canClientCancel`). | **Incomplete** |
| 9 | Cancel releases slot | Cancelled rows are outside the constraint predicate, and the engine only loads `pending`/`confirmed`. Existing test: "a cancelled slot can be rebooked". | Working correctly |
| 10 | Pending blocks | `pending` is inside the constraint and the engine's statuses. | Working correctly (no test before this branch) |
| 11 | Manual bookings | There's no app-level check: the code relies on the DB constraint, which reports `23P01` as "already has an appointment". So these are protected against overlap but **not buffers** (see #3). Owners can book outside working hours on purpose. | Working, buffer gap (#3) |
| 12 | Owner status changes | Transitions are limited by the `NEXT` map. A restore to `confirmed` goes through the DB constraint and `23P01` is handled. | Working correctly |
| 13 | "Anyone available" | Candidates are ordered by fewest appointments that day (`pickStaff`). If one insert loses a race, the code tries the next candidate. Two simultaneous "anyone" requests for the last free person: one wins and the other gets a 409. | Working correctly (unit-tested `pickStaff`; insert loop verified by reading) |
| 14 | Opening hours, staff hours, time off, closures, notice, advance window, timezone | All of these are handled in `availableSlots` / `weeklyBlocksFor` / `search`, and existing unit tests cover most of them. Staff with no hours of their own fall back to opening hours. | Working correctly |
| 15 | DST | `zonedTimeToInstant` uses a two-pass offset. On a spring-forward day, the missing hour (e.g. 01:00–02:00 London) maps onto the following hour, and duplicate instants are merged by key. Salons are rarely open then. | Working, needs tests (added) |
| 16 | Stale availability | There's no caching: the route is `no-store` and the client re-fetches after a 409. The booking path re-checks against fresh data before inserting. | Working correctly |
| 17 | Request validation | IDs are UUID-checked. The service must be visible and bookable for **this** business. Staff must be bookable for this business and linked to the service. The start time must be a slot the engine offers. A foreign staff or service ID therefore fails the lookups. The composite FKs `(staff_id, business_id)` and `(service_id, business_id)` also stop cross-business rows in the DB. | Working correctly |
| 18 | Rate limiting | DB-backed fixed window: book 8/min, cancel 10/min, slots 60/min per IP. Fails open if the DB call errors (intentional, documented). | Working correctly |
| 19 | Manage token | A random v4 UUID (122 bits), unique, UUID-validated before lookup. The appointment page also checks the slug matches. | Working correctly |
| 20 | RLS | Appointments are owner-only (`appointments_owner_all`), and anon can't read them (tested). The public API uses the service role with explicit `business_id` filters. | Working correctly |
| 21 | Rescheduling | Not implemented anywhere. No code updates `starts_at`, and the manage link only offers cancel. | **Not implemented** |
| 22 | Time off vs. concurrent booking | Time off isn't in the DB constraint. If an owner adds time off at the same moment as a booking, the booking can land in it. Low risk, and owner-driven. | Known gap, accepted |
| 23 | Losing client record | When a booking race is lost, the client row is still created. Already in `docs/follow-ups.md`. | Known, accepted |

### Recommendations (smallest safe fixes)

- **#3 and #4, one migration.** Snapshot the service buffer on each
  appointment (`buffer_minutes`). Add a trigger-maintained `blocked_until`
  (`ends_at + buffer`). Rebuild the exclusion constraint over
  `[starts_at, blocked_until)` for `pending`, `confirmed` and `late`. Two
  padded ranges overlap exactly when the engine says they clash, so the
  engine and the DB now enforce the same rule. The engine reads
  `blocked_until` instead of joining `services`, so later edits to a service
  don't move existing protections. Existing rows are backfilled from their
  service. Any existing pair that would clash under the new rule keeps a zero
  buffer, which is the same guarantee as today, so the migration can't fail
  on live data.
- **#5.** Expire holds by `deposit_status = 'pending'` instead of the
  payment-intent column. Give the Checkout Session an `expires_at` equal to
  the hold (30 minutes, Stripe's minimum), so a client can't pay for a hold
  that has already lapsed except in the few seconds around the boundary.
- **#6.** Move the late-payment decision into a pure, unit-tested function.
  Reinstate only holds that expired (`cancelled_by is null`). Treat `23P01`
  on reinstating as "slot lost": refund it, then record the refund on the
  appointment and in `appointment_deposit_events` so retries don't refund
  twice.
- **#8.** Claim the cancellation with a conditional update first, and only
  the request that wins refunds and sends emails. Log the automatic refund
  in `appointment_deposit_events`.
- **#21.** Don't build rescheduling here. When it is built, it should be a
  single `UPDATE … SET starts_at, ends_at` on the existing row (not insert a
  new row and cancel the old one). The new exclusion constraint then checks
  the new time atomically, the old time is released in the same statement,
  and the deposit stays attached to the same row. Clients should go through
  the engine; owners should go through the constraint.

## Stage 2: what changed

Nothing has been committed, pushed, or applied to any database.

### Files

- `supabase/migrations/20261207140000_appointment_buffers_in_constraint.sql`:
  adds `appointments.buffer_minutes` and `appointments.blocked_until`, plus
  a trigger that fills them. It rebuilds `appointments_no_double_booking`
  over `[starts_at, blocked_until)` for `pending`, `confirmed` and `late`
  (#3, #4, #11).
- `supabase/rollbacks/20261207140000_appointment_buffers_in_constraint.down.sql`: the undo.
- `packages/shared/src/booking.ts`: adds `SLOT_HOLDING_STATUSES`,
  `CHECKOUT_EXPIRY_MINUTES` (31), `PAYMENT_HOLD_MINUTES` (35, up from 15)
  and `latePaymentDecision()`.
- `apps/web/src/lib/booking.ts`:
  - The availability search reads `blocked_until` and the holding statuses.
  - Holds expire on `deposit_status` (#5).
  - Online inserts store the service buffer.
  - Checkout gets `expires_at`.
  - `confirmBookingPayment` uses `latePaymentDecision`, makes conditional
    (idempotent) updates, refunds on `23P01`, and throws so Stripe retries
    on failure. The new `refundLostBooking` claims the refund before calling
    Stripe and records it (#6).
  - `cancelByToken` claims the cancellation first, then refunds and logs a
    deposit event (#8).
- `apps/dashboard/src/app/(owner)/appointments/actions.ts`: manual bookings
  store the service buffer, and the conflict message mentions the gap.
- Tests: `packages/shared/test/booking-reliability.test.ts` (new, 11 tests)
  and a new section in `supabase/tests/rls.test.mjs` (23 checks).

### Behaviour changes owners will notice

- An owner can no longer add a manual booking inside another appointment's
  buffer, or put one whose own buffer runs into the next appointment. This
  is the same rule clients already had online.
- Marking a client "running late" keeps their slot.
- An unpaid online booking now holds its slot for 35 minutes, not 15. Before
  this change it never released at all (#5).

### Before applying the migration (staging first)

Run this check. Any rows it returns make the migration stop, and must be
resolved by hand first:

```sql
select a.id, a.starts_at, b.id as clashes_with
from public.appointments a
join public.appointments b on b.staff_id = a.staff_id and b.id <> a.id
where a.status = 'late' and b.status in ('pending', 'confirmed', 'late')
  and tstzrange(a.starts_at, a.ends_at) && tstzrange(b.starts_at, b.ends_at);
```

Ship the migration before or together with the app code: the new code reads
`blocked_until`.

### Remaining risks

- **Real two-connection concurrency is not tested locally.** PGlite has a
  single connection, so the "simultaneous" test runs the two inserts one
  after the other. The guarantee rests on Postgres's exclusion constraint,
  which locks across transactions. A true parallel test needs a real
  Postgres, such as the staging database.
- Business-wide closures and staff time off are still only checked by the
  app, not the database (#22).
- There's no end-to-end test of the Stripe paths. `latePaymentDecision` and
  the database side of reinstating are tested, but the refund calls aren't.
- If an automatic refund fails, it's logged and retried through the
  webhook. Nothing alerts the owner.
