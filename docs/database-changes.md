## Staging and production · `20261229120000_order_delivery_details`

**What:** additive, for the shared product checkout. `products` gains
`delivery_fee_cents` (one fee per product, 0 = free). `orders` gains
`delivery_cents`, `client_phone`, the delivery address
(`delivery_line1` … `delivery_country`) and `checkout_key`, with a partial
unique index so one checkout can't have two open orders. Existing rows keep
working through defaults; existing grants and RLS cover the new columns.

**File:** `supabase/migrations/20261229120000_order_delivery_details.sql`
(sha256 `e21f7ac8…632d35`).
**Undo:** `supabase/rollbacks/20261229120000_order_delivery_details.down.sql`.
Revert the application code first. It deletes every order's delivery address
and every product's delivery fee.

The code that uses it (#98) was deployed on 29 Dec 2026, before this was
applied, so product checkout and saving a product could not work in between.
Production had no products or orders at the time.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Columns absent; 0 products, 0 orders; history ended at `fresh_pair_template` | Same |
| Applied | 1 Jan 2027 20:02 UTC, history version `20270101200240` (`order_delivery_details`), by Claude through the Supabase connection at the owner's request, from the repo file as-is | 1 Jan 2027 20:02 UTC, history version `20270101200254` (`order_delivery_details`), same way, after staging verified |
| Verified | All 10 columns, 3 checks and the partial unique index present; RLS still on for both tables; anon can't read orders; owners can set the fee | Same checks |

## Staging and production · `20261223231500_fresh_pair_template`

**What:** adds the `fresh-pair` row to `public.templates` (position 14),
allowing businesses to select the Fresh Pair (custom-colorway one-page nail
studio) template. Additive; no existing rows or business content are changed.
Positions 10, 12, 13 and 15 are kept for Color Study, Take One, Soft Kiln and
Petal Press, which are not applied yet.

**File:** `supabase/migrations/20261223231500_fresh_pair_template.sql`
(sha256 `49a8caae…9713a`, as merged in #89).
**Undo:** `supabase/rollbacks/20261223231500_fresh_pair_template.down.sql`.
Revert the application code first.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Row absent; 12 templates; history ended at `platform_eight_template` | Same |
| Applied | 24 Dec 2026 02:09 UTC, history version `20261224020904` (`fresh_pair_template`), by Claude through the Supabase connection at the owner's request, from the repo file as-is | 24 Dec 2026 02:09 UTC, history version `20261224020911` (`fresh_pair_template`), same way, after staging verified |
| Verified | `fresh-pair` present at position 14, `is_active` true, 13 templates | Same checks |

## Staging and production · `20261223234000_platform_eight_template`

**What:** adds the `platform-eight` row to `public.templates` (position 16),
allowing businesses to select the Platform Eight (transit-wayfinding one-page
nail studio) template. Additive; no existing rows or business content are
changed. Positions 10 and 12 to 15 are kept for Color Study, Take One, Soft
Kiln, Fresh Pair and Petal Press, which are not applied yet.

**File:** `supabase/migrations/20261223234000_platform_eight_template.sql`
(sha256 `ee779361…026e6a`, as merged in #90).
**Undo:** `supabase/rollbacks/20261223234000_platform_eight_template.down.sql`.
Revert the application code first.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Row absent; 11 templates; history ended at `side_b_template` | Same |
| Applied | 24 Dec 2026 01:35 UTC, history version `20261224013513` (`platform_eight_template`), by Claude through the Supabase connection at the owner's request, from the repo file as-is | 24 Dec 2026 01:35 UTC, history version `20261224013522` (`platform_eight_template`), same way, after staging verified |
| Verified | `platform-eight` present at position 16, `is_active` true, 12 templates | Same checks |

## Staging and production · `20261223190000_side_b_template`

**What:** adds the `side-b` row to `public.templates` (position 11),
allowing businesses to select the Side B (listening-room one-page hair
salon) template. Additive; no existing rows or business content are changed.
Position 10 is kept for Color Study, which is not applied yet.

**File:** `supabase/migrations/20261223190000_side_b_template.sql`
(sha256 `b62b2879…aa982e9`, as merged in #83).
**Undo:** `supabase/rollbacks/20261223190000_side_b_template.down.sql`.
Revert the application code first.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Row absent; 10 templates; history ended at `20261221090000_platform_reviews_grants` | Same |
| Applied | 23 Dec 2026 18:28 UTC, history version `20261223182800` (`side_b_template`), by Claude through the Supabase connection at the owner's request, from the repo file as-is | 23 Dec 2026 18:28 UTC, history version `20261223182812` (`side_b_template`), same way, after staging verified |
| Verified | `side-b` present at position 11, `is_active` true, 11 templates | Same checks |

## Staging and production · `20261217120000_platform_reviews` and `20261221090000_platform_reviews_grants`

**What:** additive. Owner reviews of Glam Site Studios (#56). Adds
`public.platform_reviews` (one review per business; owners can read and
submit their own as `pending`, staff approve with the service role) and
`public.platform_review_requests` (when each owner was emailed). Both have
RLS on; the requests table has no policies on purpose (service role only).
The second file revokes the full table grants that Supabase's default
privileges gave `anon` and `authenticated` on the new tables, leaving
`authenticated` with select and insert on `platform_reviews` only, the same
pattern as `template_purchases`. RLS already guarded the rows; this makes the
grants match.

**Files:** `supabase/migrations/20261217120000_platform_reviews.sql`
(sha256 `0938f71f…df1c11bd5`) and
`supabase/migrations/20261221090000_platform_reviews_grants.sql`.
**Undo:** `supabase/rollbacks/20261221090000_platform_reviews_grants.down.sql`,
then `supabase/rollbacks/20261217120000_platform_reviews.down.sql` (loses
every review; revert the review code from #56 first). `npm run test:db`
checks both round trips and the grants.
**Order:** the code from #56 was already on `main` and deployed; it hides the
home page section and fails quietly until the tables exist.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Tables absent; `set_updated_at` present; 1 business; history ended at `sundown_club_template` | Tables absent; `set_updated_at` present; 3 businesses; history ended at `sundown_club_template` |
| Applied | 21 Dec 2026 09:16 UTC, history versions `20261221091623` (`platform_reviews`) and `20261221091701` (`platform_reviews_grants`), by Claude through the Supabase connection at the owner's request, from the repo files as-is | 21 Dec 2026 09:17 UTC, history versions `20261221091725` and `20261221091727`, same way, after staging verified |
| Verified | Both tables present, 0 rows; 2 policies and the `updated_at` trigger present; `anon` has no grants; `authenticated` has only SELECT and INSERT on `platform_reviews`; security advisor shows only the intended no-policy note for `platform_review_requests` (alongside `cancellation_feedback`, `leads`, `rate_limits`) and the leaked-password warning | Same checks |

## Staging and production · `20261220200000_sundown_club_template`

**What:** adds the `sundown-club` row to `public.templates` (position 9),
allowing businesses to select the Sundown Club (1960s Palm Springs swim-club
one-page nail studio) template. Additive; no existing rows or business
content are changed.

**File:** `supabase/migrations/20261220200000_sundown_club_template.sql`
(sha256 `e6c0edf6…129dcb54f`, as merged in #68).
**Undo:** `supabase/rollbacks/20261220200000_sundown_club_template.down.sql`.
Revert the application code first.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Row absent; history ended at `curl_assembly_template` | Row absent; 9 templates (luxe … curl-assembly, positions 0–8) |
| Applied | 20 Dec 2026 21:56 UTC, history version `20261220215628` (`sundown_club_template`), by Claude through the Supabase connection at the owner's request, from the repo file as-is | 21 Dec 2026 04:01 UTC, history version `20261221040124` (`sundown_club_template`), same way, after staging verified. A second attempt in the same second failed on the history key and changed nothing |
| Verified | `sundown-club` present at position 9, `is_active` true, 10 templates | Same checks |

## Staging and production · `20261220190000_curl_assembly_template`

**What:** adds the `curl-assembly` row to `public.templates` (position 8),
allowing businesses to select the Curl Assembly (magazine-style one-page curl
salon) template. Additive; no existing rows or business content are changed.

**File:** `supabase/migrations/20261220190000_curl_assembly_template.sql`
(sha256 `4b502bfd…7b05da5`, as merged in #67).
**Undo:** `supabase/rollbacks/20261220190000_curl_assembly_template.down.sql`.
Revert the application code first.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Row absent; 8 templates (luxe … lido, positions 0–7); history ended at `template_purchases` | Same eight templates; same history end |
| Applied | 20 Dec 2026, by Claude through the Supabase connection at the owner's request, from the repo file as-is | 20 Dec 2026 21:56 UTC, history version `20261220215633`, same way, after staging verified |
| Verified | `curl-assembly` present at position 8, `is_active` true, 9 templates | Same checks |

Note: on 21 Dec ~04:01 UTC the same insert was run again on both projects (a no-op thanks to `on conflict do nothing`), so each history has a second entry named `curl_assembly_template`.

## Staging and production · `20261220100000_template_purchases`

**What:** additive. New table `public.template_purchases` (one row per
premium template a business has bought: template, amount, currency, unique
Stripe Checkout Session id; unique per business and template). Owners read
their own; only the service role writes.

**File:** `supabase/migrations/20261220100000_template_purchases.sql`
(sha256 `34617840…2efa949f`).
**Undo:** `supabase/rollbacks/20261220100000_template_purchases.down.sql`.
`npm run test:db` checks the round trip.
**Order:** after `20261219140000_spin_jobs`; apply before the code ships
(the templates pages read it).

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | History ends at `spin_jobs` | History ends at `spin_jobs` |
| Applied | 20 Dec 2026 ~09:29 UTC, by Claude through the Supabase connection, approved by the owner | 20 Dec 2026 ~09:30 UTC, by Claude through the Supabase connection, approved by the owner |
| Verified | Table present; RLS on, one policy; anon can't read; owners can read but not insert; `hair-studio` row exists in `templates` | Same checks pass |

## Staging and production · `20261219140000_spin_jobs`

**What:** additive. `public.look_jobs` gains `kind` ('look' or 'spin',
default 'look', so existing rows are looks), `video_operation` (jsonb),
`video_url` and `frames` (text[], at most 72). The check "a ready job has
its picture" becomes `look_jobs_ready_has_result`: a look needs `look_url`,
a spin needs at least one frame. Policies and grants are unchanged.

**File:** `supabase/migrations/20261219140000_spin_jobs.sql`
(sha256 `667a73fa…6e910b646`).
**Undo:** `supabase/rollbacks/20261219140000_spin_jobs.down.sql` (deletes
spin jobs; their ledger entries stay). `npm run test:db` checks the round trip.
**Order:** after `20261219120000_look_jobs`; apply before the code ships.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | History ends at `look_jobs` | History ends at `look_jobs` |
| Applied | 20 Dec 2026 ~09:16 UTC, by Claude through the Supabase connection, approved by the owner | 20 Dec 2026 ~09:17 UTC, by Claude through the Supabase connection, approved by the owner |
| Verified | Four new columns present; `look_jobs_check` replaced by `look_jobs_ready_has_result`; RLS on, one policy; anon can't read, owners can't update; existing rows are all `kind = 'look'` | Same checks pass |

## Staging and production · `20261219120000_look_jobs`

**What:** additive. New table `public.look_jobs` ("Create look" jobs: the
source photo, the cut-out, the status and the model used). Owners read their
own; only the service role writes. Two partial unique indexes on
`ai_credit_entries.look_job_id` so a job is charged once and refunded at
most once.

**File:** `supabase/migrations/20261219120000_look_jobs.sql`
(sha256 `b4c0f676…311f4817`).
**Undo:** `supabase/rollbacks/20261219120000_look_jobs.down.sql`.
`npm run test:db` checks the round trip.
**Order:** after `20261219100000_ai_credits`.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | History ended at `ai_credits` | History ended at `ai_credits` |
| Applied | 19 Dec 2026 ~21:40 UTC, by Claude through the Supabase connection, approved by the owner | 19 Dec 2026 ~21:42 UTC, by Claude through the Supabase connection, approved by the owner |
| Verified | Table has RLS and one owner-read policy; anon can't read, owners can't insert | Same checks pass |

## Staging and production · `20261219100000_ai_credits`

**What:** additive. New table `public.ai_credit_entries`, a ledger of AI
look credits per business (welcome, top_up, look_charge, look_refund; the
balance is the sum). Owners can read their own rows; only the service role
writes. Two service-role functions: `grant_ai_welcome_credit` (once per
business, enforced by a partial unique index) and `charge_ai_credits`
(locks per business, refuses a charge above the balance). A top-up's
Stripe Checkout Session id is unique, so the webhook and the billing page
can both record it safely.

**File:** `supabase/migrations/20261219100000_ai_credits.sql`
(sha256 `8b9ce86e…794c3374`).
**Undo:** `supabase/rollbacks/20261219100000_ai_credits.down.sql`.
`npm run test:db` checks the round trip.
**Order:** apply before the code that reads it ships; the billing page
shows the panel only for Hair Studio sites.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | History ended at `booking_whatsapp_payments` | History ended at `booking_whatsapp_payments` |
| Applied | 19 Dec 2026 ~21:40 UTC, by Claude through the Supabase connection, approved by the owner | 19 Dec 2026 ~21:42 UTC, by Claude through the Supabase connection, approved by the owner |
| Verified | Table has RLS and one owner-read policy; anon can't read, owners can't insert; owners can't call the credit functions | Same checks pass |

## Staging and production · `20261215100000_booking_whatsapp_payments`

**What:** additive. New nullable column
`public.booking_settings.whatsapp_payment_number` (digits-only international
number, checked against `^[1-9][0-9]{7,14}$`). When set, and a deposit is
due but Stripe can't take it, the booking flow ends with a "Pay on WhatsApp"
button. Nothing reads it until the app code ships, and the app reads
booking settings with `select *`, so order doesn't matter.

**File:** `supabase/migrations/20261215100000_booking_whatsapp_payments.sql`
(sha256 `f30e35c5…e8d2a7df`).
**Undo:** `supabase/rollbacks/20261215100000_booking_whatsapp_payments.down.sql`.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | History ended at `business_status_enum` | History ended at `business_status_enum` |
| Applied | 15 Dec 2026, by Claude through the Supabase connection | 15 Dec 2026 16:51 UTC, by Claude through the Supabase connection, approved by the owner |
| Verified | Column present, `text`, nullable | Column present; Q90s Beauty & Spa set to `233542935941` (its only row) |

## Staging and production · `20261207160000_business_status_enum`

**What:** convenience. `public.businesses.status` changes from `text` plus
`businesses_status_check` to a new enum, `public.business_status`
(`draft`, `live`, `paused`), so Supabase's table editor shows a dropdown.
The values and the default (`draft`) are unchanged. Postgres won't change
a column's type while a policy reads it, so the seven read policies that
compare status (`businesses_read`, `opening_hours_read`,
`service_categories_read`, `services_read`, `staff_read`,
`staff_services_read`, `products_read`) are dropped and recreated with
identical rules. No app code changes: PostgREST turns the strings into the
enum.

**File:** `supabase/migrations/20261207160000_business_status_enum.sql`
(sha256 `a97b3964…7a01e3dfb`).
**Undo:** `supabase/rollbacks/20261207160000_business_status_enum.down.sql`
(no code revert needed). `npm run test:db` checks the round trip.
**Order:** any time. The code works the same before and after.
**Pre-check for production:** `select status, count(*) from
public.businesses group by status` returns only the three values, and all
seven policies exist (`products_read` comes from `retail_products`).

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Text with `businesses_status_check`; 1 business (`live`); history ended at `appointment_buffers_in_constraint`; no other session had applied it | Pre-check passed: text with `businesses_status_check`; 2 businesses, both `draft`; all 7 policies present, fingerprint `4b67d8f7…` identical to staging's (casts aside); no `business_status` type |
| Applied | 7 Dec 2026 23:18 UTC, history version `20261207231844`, by Claude through the Supabase connection at the owner's request, from the repo file as-is | |
| Verified | Column is `business_status`, default `'draft'::business_status`; old check gone; all 7 policies present; `anon` still sees 1 business, 25 services and 1 staff (same as before); setting `archived` is rejected; `anon` keeps its column grant on `status`; security advisor unchanged | 7 Dec 2026 23:21 UTC, history version `20261207232127`, by Claude through the Supabase connection at the owner's request, after PR #45 merged (`9b8e767`), from the repo file as-is. Verified: column is `business_status`, default `'draft'::business_status`; old check gone; both rows still `draft`; policy fingerprint unchanged; `anon` sees 0 businesses (both draft) and keeps its column grant on `status`; setting `archived` is rejected; security advisor unchanged |

## Staging and production · `20261207140000_appointment_buffers_in_constraint`

**What:** booking reliability. Adds `buffer_minutes` and `blocked_until` to
`public.appointments`, and a trigger that fills the buffer from the service
when an insert doesn't give one and keeps `blocked_until = ends_at + buffer`.
It rebuilds `appointments_no_double_booking` over `[starts_at, blocked_until)`
for `pending`, `confirmed` and `late`. Before, the rule was bare
`[starts_at, ends_at)` for `pending` and `confirmed`. See
`docs/booking-reliability-audit.md`.

**File:** `supabase/migrations/20261207140000_appointment_buffers_in_constraint.sql`
(sha256 `8e11d3e4…0bba2f`, same as commit `6131743`).
**Undo:** `supabase/rollbacks/20261207140000_appointment_buffers_in_constraint.down.sql`.
Revert the application code first: it reads `blocked_until`.
**Order:** apply before the code is deployed. The current code keeps
working with it, because the trigger fills the buffer on its inserts.
**Pre-check:** the query in `docs/booking-reliability-audit.md`. Any
"running late" appointment that already overlaps a live booking stops the
migration.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Old rule; columns absent; 5 appointments (2 live); pre-check returned 0 rows; history ended at `hide_private_business_columns` | Not logged at the time |
| Applied | 7 Dec 2026 11:50 UTC, history version `20261207115030`, by Claude through the Supabase connection at the owner's request, from the repo file as-is | Applied 7 Dec 2026 12:08 UTC, history version `20261207120823`. Found in the production history on 21 Dec 2026; who applied it and the checks run weren't logged |
| Verified | New rule present; both columns NOT NULL; trigger present (not security definer); all 5 rows backfilled with `blocked_until` correct. Real concurrency, from parallel REST requests on separate connections: 20 simultaneous bookings for one person and time gave 1 success and 19 `23P01`; 10 simultaneous buffer-clash pairs had exactly 1 winner each (5 early, 5 late, within 0.32 s). Rolled-back SQL checks: pending and late hold the slot; cancelled releases it; reinstating over a newer booking is refused; a booking inside a buffer is refused; moving into a buffer is refused; `blocked_until` can't be forged. All test rows (14 appointments, 1 hidden service, dated 2099) were deleted; 5 appointments remain. Security advisor unchanged | |

## Staging and production · `20261207120000_hide_private_business_columns`

**What:** security fix. `anon` and `authenticated` could select every column
of a live business, including `preview_token` (opens the owner's unpublished
draft). Table-level `SELECT` on `public.businesses` is replaced by a column
grant of every column except `preview_token`. Row policies are unchanged.
`select *` on `businesses` now fails for those roles, so the app selects
`BUSINESS_COLUMNS` (`packages/shared/src/mappers.ts`) and the dashboard reads
the owner's own token with the service role.

**File:** `supabase/migrations/20261207120000_hide_private_business_columns.sql`.
**Undo:** `supabase/rollbacks/20261207120000_hide_private_business_columns.down.sql`
(no code revert needed). **Order:** deploy the code first, then apply; the
old code's `select("*")` breaks public sites and the dashboard once applied.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Table-level SELECT for anon and authenticated; columns match the repo; 1 business | Same grants and columns; 0 businesses. Apply after the code is merged and deployed |
| Applied | 7 Dec 2026 09:32 UTC, history version `20261207093230`, by Claude through the Supabase connection at the owner's request, from the repo file as-is | Applied 7 Dec 2026 09:38 UTC, history version `20261207093842`. Found in the production history on 21 Dec 2026; who applied it and the checks run weren't logged |
| Verified | `anon` and `authenticated` lack SELECT on `preview_token`; `anon` still sees the 1 live business, 25 services and 1 staff; `select preview_token` as `anon` is denied; security advisor unchanged (only the intended no-policy notes and leaked-password warning) | |

## Applied · `20261207100000_billing_interval_and_cancellation`

**What:** yearly billing and the cancel flow. Adds `billing_interval`
(default `'month'`), `cancel_at_period_end` (default false) and
`retention_offer_used_at` to `public.business_billing`, and a new
`public.cancellation_feedback` table (RLS on, no policies, service role
only, like `leads`). Additive; existing rows get the defaults.

**File:** `supabase/migrations/20261207100000_billing_interval_and_cancellation.sql`.
**Undo:** `supabase/rollbacks/20261207100000_billing_interval_and_cancellation.down.sql`.
Revert the application code first.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Columns and table absent; 1 `business_billing` row; history ended at `20261201230000_lido_template` | Columns and table absent; 0 businesses, 0 `business_billing` rows; history ended at `20261201230000_lido_template` |
| Applied | 7 Dec 2026 08:23 UTC, history version `20261207082301`, by Claude through the Supabase connection, from the repo file as-is | 7 Dec 2026 08:25 UTC, history version `20261207082539`, same way, at the owner's go-ahead after PR #35 merged (before Stripe testing) |
| Verified | 3 new columns present and readable by `authenticated`; `cancellation_feedback` exists; security advisor shows only the intended "RLS on, no policy" note for it, `leads` and `rate_limits` | Same checks |

## Applied · `20261201230000_lido_template`

**What:** adds the `lido` row to `public.templates` (position 7), allowing
businesses to select the Lido (café-shopfront one-page hair salon) template.
Additive; no existing rows or business content are changed.

**File:** `supabase/migrations/20261201230000_lido_template.sql`
(sha256 `b43b20bd…07bc3`, same as `main` at `37b33b4`).
**Undo:** `supabase/rollbacks/20261201230000_lido_template.down.sql`.
Revert the application code first.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Row absent; templates luxe, salon, barber, heavenly-massage, hair-studio, atelier, exhibit (positions 0–6); history ended at `20261201190000_exhibit_template` | Same seven templates; same history end |
| Applied | 7 Dec 2026 07:06 UTC, history version `20261207070645`, by Claude through the Supabase connection at the owner's request, from the repo file as-is | 7 Dec 2026 07:06 UTC, history version `20261207070654`, same way, after staging verified |
| Verified | `lido` present at position 7, `is_active` true, 8 templates; Supabase history ends at `20261201230000_lido_template` | Same checks |

## Applied · `20261201190000_exhibit_template`

**What:** adds the `exhibit` row to `public.templates` (position 6), allowing
businesses to select the Exhibit (gallery-show one-page hair salon) template.
Additive; no existing rows or business content are changed.

**File:** `supabase/migrations/20261201190000_exhibit_template.sql`.
**Undo:** `supabase/rollbacks/20261201190000_exhibit_template.down.sql`.
Revert the application code first.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Row absent; templates luxe, salon, barber, heavenly-massage, hair-studio, atelier (positions 0–5); history ended at `20261201170000_atelier_template` | Same six templates; same history end |
| Applied | 1 Dec 2026, by Claude through the Supabase connection at the owner's request, from the repo file as-is | 1 Dec 2026, same way, after staging verified |
| Verified | `exhibit` present at position 6, `is_active` true, 7 templates; Supabase history ends at `20261201190000_exhibit_template`; `npm run test:db` passes | Same checks |

## Applied · `20261201170000_atelier_template`

**What:** adds the `atelier` row to `public.templates`, allowing businesses to
select the Atelier (flagship one-page hair salon) template. No existing rows or
business content are changed.

**File:** `supabase/migrations/20261201170000_atelier_template.sql`.
**Undo:** `supabase/rollbacks/20261201170000_atelier_template.down.sql`.
Revert the application code first.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Row absent; templates luxe, salon, barber, heavenly-massage, hair-studio (positions 0–4) | Row absent; same five templates |
| Applied | 1 Dec 2026, by Claude through the Supabase connection at the owner's request, from the repo file as-is | 1 Dec 2026, same way, after staging verified |
| Verified | `atelier` present at position 5, `is_active` true | `atelier` present at position 5, `is_active` true; Supabase history ends at `20261201170000_atelier_template` |

## Applied · production catch-up (1 Dec 2026)

**What:** production was missing every migration after
`20261102090000_booking_core`, so it was brought level with staging. Applied
in timestamp order, one migration per step, each from the repo file as-is,
by Claude through the Supabase connection at the owner's request:

`20261102120000_booking_ui_extras`, `20261103000000_hosting_tiers_and_email_quota`,
`20261103010000_connect_charges_enabled`, `20261103020000_discount_codes`,
`20261104000000_finance_extras`, `20261104010000_business_policies_and_terms`,
`20261104020000_checkin_late_referrals`, `20261105000000_rate_limits`,
`20261106000000_booking_addon_gate`, `20261107000000_business_preview_token`,
`20261108000000_leads_call_at`, `20261109000000_platform_referrals`,
`20261110000000_universal_payout_methods`, `20261111000000_appointment_deposit_events`,
`20261130090000_grant_tax_rate_percent_update`, `20261130100000_retail_products`,
`20261201100000_hair_studio_template`, `20261201110000_product_spin_and_details`.

| | Production `ufrfhimjmvltpdtcoord` |
| --- | --- |
| Before | History ended at `heavenly_massage_template`; no `businesses.tax_rate_percent`, no retail tables; 0 businesses, clients and appointments, so no data was at risk |
| Applied | 1 Dec 2026, all 18 succeeded; Supabase history names match the file names |
| Verified | `public` schema matches staging exactly: 267 columns, 47 policies and table grants have identical fingerprints, and every migration function's source matches. Production also has an `rls_auto_enable` function that staging doesn't; it isn't from a repo migration, predates this change and was left alone |
| Security advisor | Clean (only the intended `leads`/`rate_limits` no-policy notes) |

**Undo:** each migration's script in `supabase/rollbacks/`, newest first.

## Applied · `20261201110000_product_spin_and_details`

**What:** adds `products.spin_frames` (ordered image URLs for a 360° photo
spin, at most 72) and `products.details` (a JSON array of label/value specs,
at most 12) for the Hair Studio template. Additive; existing table grants and
RLS policies already cover new columns.

**File:** `supabase/migrations/20261201110000_product_spin_and_details.sql`.
**Undo:** `supabase/rollbacks/20261201110000_product_spin_and_details.down.sql`.
Revert the dashboard product form and Hair Studio code first.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Columns absent; 0 products (1 Dec 2026) | Not applied: production has no `products` table, and is missing every migration from `20261102120000_booking_ui_extras` onwards |
| Applied | 1 Dec 2026, by Claude through the Supabase connection | Applied 1 Dec 2026 (production catch-up, see the top entry) |
| Verified | Both columns present with defaults `'{}'` / `'[]'`; `authenticated` can insert/update them, `anon` can select (existing table grants) | Verified in the production catch-up (see the top entry) |
| Security advisor | Clean (only the existing `leads`/`rate_limits` no-policy notes and leaked-password protection warning) | Verified in the production catch-up (see the top entry) |

## Applied · `20261201100000_hair_studio_template`

**What:** adds the `hair-studio` row to `public.templates`, allowing
businesses to select the Hair Studio (3D wig try-on shop) template. No
existing rows or business content are changed.

**File:** `supabase/migrations/20261201100000_hair_studio_template.sql`.
**Undo:** `supabase/rollbacks/20261201100000_hair_studio_template.down.sql`.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Row absent; templates luxe, salon, barber, heavenly-massage | Row absent; same four templates |
| Applied | 1 Dec 2026, by Claude through the Supabase connection | Applied 1 Dec 2026 (production catch-up, see the top entry) |
| Verified | `hair-studio` present at position 4 | Verified in the production catch-up (see the top entry) |

## Applied · `20261130100000_retail_products`

**What:** adds `products`, `orders` and `order_items` tables for the retail
add-on (sell wigs/extensions/hair-care alongside a booking site — not a new
niche, see AGENTS.md rule 3 and `docs/build-plan.md`). Owner-only CRUD on
`products` with a public-read policy for active products on live
businesses, matching the `services` pattern exactly; `orders`/`order_items`
are read-only to owners (plus an owner update on `orders` for status) since
they're meant to be written only by server code (the Stripe webhook),
mirroring `leads`/`enquiries`. `product_variants` is deliberately deferred —
see `docs/follow-ups.md`. Nothing existing is touched; staging's leftover
migration-history rows from Ansaa's original `orders`/`order_refunded_status`
migrations were checked first and confirmed to have left no actual
`products`/`orders`/`order_items` tables behind.

**File:** `supabase/migrations/20261130100000_retail_products.sql`.
**Undo:** `supabase/rollbacks/20261130100000_retail_products.down.sql`. Revert
the retail dashboard pages and checkout code first — they read/write these
tables.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Tables absent; confirmed via `information_schema.tables` | Not checked this session |
| Applied | By Claude through the Supabase connection | Applied 1 Dec 2026 (production catch-up, see the top entry) |
| Verified | Inserted a test product/order/order_item scoped to the one live business, confirmed the composite FK and `on delete set null` (deleting the product nulled `order_items.product_id` while keeping `name_snapshot`/`price_cents_snapshot`), then deleted all three test rows — table counts back to 0 | Verified in the production catch-up (see the top entry) |
| Security advisor | Clean (only the pre-existing `leads`/`rate_limits` no-policy notes and the unrelated leaked-password-protection warning) | Verified in the production catch-up (see the top entry) |

## Applied · `20261130090000_grant_tax_rate_percent_update`

**What:** grants `authenticated` UPDATE on `businesses.tax_rate_percent`.
`20261104000000_finance_extras` added that column but never granted it, and
because the Business details form updates every column in one statement,
Postgres rejected the whole update whenever a value was present for it —
breaking every save on that page, not just the tax rate (currency included).

**File:** `supabase/migrations/20261130090000_grant_tax_rate_percent_update.sql`.
**Undo:** `supabase/rollbacks/20261130090000_grant_tax_rate_percent_update.down.sql`.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Grant absent; any Business details save failed with `permission denied for table businesses` | Not checked this session |
| Applied | By Claude through the Supabase connection | Applied 1 Dec 2026 (production catch-up, see the top entry) |
| Verified | Changed country + saved via the dashboard UI; persisted after reload | Verified in the production catch-up (see the top entry) |

## Applied · `20261124190000_heavenly_massage_template`

**What:** adds the `heavenly-massage` row to `public.templates`, allowing
businesses to select the Heavenly Massage template. No existing rows or
business content are changed.

**File:** `supabase/migrations/20261124190000_heavenly_massage_template.sql`.
**Undo:** `supabase/rollbacks/20261124190000_heavenly_massage_template.down.sql`.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Row absent; template switch to Heavenly Massage failed the `businesses.template_id` foreign key | Same as staging |
| Applied | By Claude through the Supabase connection | By Claude through the Supabase connection |
| Verified | `select id, name, position from public.templates` shows `heavenly-massage` at position 3 | Same query confirms the row |

**Release gate:** check migration history on staging and production, apply to
staging first, verify the catalogue row and run the security advisor, then
apply to production. Do not select this template for a live business until its
catalogue row is present.

---

# Database change log


Every change made to the **staging** or **production** Supabase databases,
newest first. Use it to see what changed, when, and how to undo it.

## How changes are made

1. The change is a migration file in `supabase/migrations/`, reviewed in a
   pull request and covered by `npm run test:db`.
2. Every migration that changes structure has an undo script in
   `supabase/rollbacks/{same name}.down.sql`, tested locally (apply, undo,
   apply again) before it goes anywhere.
3. A read-only check records the database's state before the change.
4. **Staging first.** Apply, verify, run Supabase's security advisor.
5. Then production, with the same checks.
6. The migration is recorded in Supabase's own history
   (`supabase_migrations.schema_migrations`, shown in Dashboard → Database →
   Migrations) under its repo file name, e.g. `20261102090000_booking_core`.
   Supabase gives it its own version number (the time it ran); the name is
   what links it to the file.
7. An entry is added below, in the same pull request or straight after.

Before starting, check this log and the migration history on both projects
(`list_migrations`, or Dashboard → Database → Migrations), in case another
session has already applied the change.

## How to undo a change

1. Turn off or revert the code that depends on it first (see the entry).
2. Run the undo script in Supabase → SQL Editor, on staging, then production.
3. Remove the migration's row from the history, so it can be applied again
   later:
   `delete from supabase_migrations.schema_migrations where name = '{name}';`
4. Add an entry below saying what was undone and why.

---

## 7 Nov 2026 · `20261111000000_appointment_deposit_events`

**What:** adds `appointment_deposit_events`, an append-only log of every
refund/forfeit on an appointment's deposit (`kind`: `refunded` or
`forfeited`, `amount_cents`, `created_at`), scoped by `business_id` with the
same owner-RLS pattern as `appointments`. Needed because
`appointments.refund_cents`/`refunded_at` only ever held the latest refund,
so a deposit could never be refunded in two parts and forfeits left no
record at all. Nothing existing is dropped or rewritten.

**File:** `supabase/migrations/20261111000000_appointment_deposit_events.sql`.
**Undo:** `supabase/rollbacks/20261111000000_appointment_deposit_events.down.sql`.
Drops the table; turn off or revert the refund/forfeit UI and actions first,
since they insert into and read from it.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Checked via `list_migrations`: not applied | Not checked/applied in this session |
| Applied | Same session, by Claude through the Supabase connection | Applied 1 Dec 2026 (production catch-up, see the top entry) |
| Name in history | `20261111000000_appointment_deposit_events` | — |
| Verified | `select count(*) from appointment_deposit_events` succeeds (0 rows) | — |
| Security advisor | Clean for the new table (only the same pre-existing, unrelated findings as above) | — |

**Why this happened:** Phase 3 (refunds and no-show rules) was mostly built
already, but owners could only ever record one refund per appointment and
had no visibility into deposit history; marking a no-show also didn't
prompt the owner to keep the deposit.

**Still open:** production needs this migration before the feature ships
live there.

---

## 7 Nov 2026 · `20261109000000_platform_referrals`

**What:** adds three new tables for the "Earn" business-to-business referral
program: `platform_referrals`, `platform_referral_earnings`,
`platform_referral_payout_details`, with RLS policies scoping owners to their
own rows (insert/select only; staff/service-role does everything else).
Nothing existing is dropped or rewritten.

**File:** `supabase/migrations/20261109000000_platform_referrals.sql`.
**Undo:** `supabase/rollbacks/20261109000000_platform_referrals.down.sql`
(written alongside this log entry — missing when the feature first merged).
Drops all three tables; turn off the owner-facing Earn page and admin Earn
pipeline first, since both read/write them.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Migration file existed in the repo (merged with the Earn feature) but was never applied; checked via `list_migrations` and `information_schema.tables` — no `platform_referral*` tables present | Not checked/applied in this session |
| Applied | 10:59:35 UTC, history version `20261107105935`, by Claude through the Supabase connection | Applied 1 Dec 2026 (production catch-up, see the top entry) |
| Name in history | `20261109000000_platform_referrals` | — |
| Verified | `select count(*) from platform_referrals` succeeds (0 rows) | — |
| Security advisor | Clean for the new tables (only pre-existing, unrelated findings: `leads` and `rate_limits` RLS-enabled-no-policy, and leaked-password-protection) | — |

**Why this happened:** the Earn feature's migration file was committed but
the apply step was missed, so the owner-facing referral form failed on every
submit with a generic "something went wrong" error until this was caught and
fixed.

**Still open:** production needs the same migration before Earn ships live
there — not done in this session, since it wasn't needed to fix the staging
bug being debugged.

---

## 7 Nov 2026 · `20261110000000_universal_payout_methods`

**What:** reshapes `platform_referral_payout_details` so payout fields work
for referrers outside the UK, not just UK bank transfer. Renames
`account_number` → `identifier` and `sort_code` → `identifier_2`, and adds a
`method` column (`bank_uk`, `iban`, `zelle`, `cashapp`, `paypal`, `interac`)
with a check constraint, defaulting existing rows to `bank_uk`. The two
identifier columns are now generic slots whose meaning depends on `method`
(e.g. IBAN + BIC/SWIFT for `iban`, email/phone for `zelle`/`interac`, a
$cashtag for `cashapp`, an email for `paypal`), documented via column
comments. Nothing is dropped except the UK-specific column names.

**File:** `supabase/migrations/20261110000000_universal_payout_methods.sql`.
**Undo:** `supabase/rollbacks/20261110000000_universal_payout_methods.down.sql`.
Drops `method`, then renames `identifier_2` back to `sort_code` and
`identifier` back to `account_number`; turn off or revert the Earn payout
details UI/actions first, since they read and write `method`/`identifier`/
`identifier_2`.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | `platform_referral_payout_details` had UK-only `account_number`/`sort_code` columns, applied as part of `20261109000000_platform_referrals` the same session | Not checked/applied in this session |
| Applied | Same session, by Claude through the Supabase connection | Applied 1 Dec 2026 (production catch-up, see the top entry) |
| Name in history | `20261110000000_universal_payout_methods` | — |
| Verified | `information_schema.columns` for the table shows `business_id, account_name, identifier, identifier_2, notes, updated_at, method` | — |
| Security advisor | Re-checked clean after the change (same pre-existing unrelated findings as above) | — |

**Why this happened:** the owner-facing payout details form only asked for a
UK account number and sort code, which doesn't work for referrers banking in
the US, Canada, or Europe. Staff also had no visibility into payout details
at all before this session — the admin Earn pipeline now shows them
read-only per referral so staff can actually pay commissions out.

**Still open:** production needs both this migration and
`20261109000000_platform_referrals` before Earn ships live there.

---

## 2 Nov 2026 · `20261102090000_booking_core`

**What:** adds `appointments.cancelled_by` (`client` or `business`, nullable)
and the function `public.upsert_booking_client(uuid, text, text, text)`.
Nothing is dropped or rewritten. Needed by booking phase 1 (PR #3).

**File:** `supabase/migrations/20261102090000_booking_core.sql`
(sha256 `d76b655c…3d22c`, same as `main` at `906d6a1`).
**Undo:** `supabase/rollbacks/20261102090000_booking_core.down.sql`. Dropping
the column loses who cancelled each appointment. Turn off Glam Site booking
or revert PR #3's code first, because booking and cancelling call both.

| | Staging `idlqgpervgglazzozhkb` | Production `ufrfhimjmvltpdtcoord` |
| --- | --- | --- |
| Before | Project was paused; restored 08:50 UTC | Checked 08:49 UTC: not applied; `clients_business_email_key` present; 0 businesses, clients, appointments |
| Applied | 08:55:22 UTC, history version `20261102085522`, by a separate session (most likely Claude Code following the handoff prompt), not this one | 11:47:17 UTC, history version `20261102114717`, by Claude through the Supabase connection |
| Name in history | `20261102090000_booking_core` | `20261102090000_booking_core` |
| Verified | Function body matches the repo file; not security definer; execute granted to `authenticated` and `service_role` only (not `anon`); column check correct; 0 businesses | Same checks; function definition fingerprint `2e5010447e6dc4cf5a5b42fcf6bf93c3`, identical to staging |
| Security advisor | Clean (only the intended `leads` note) | Clean (only the intended `leads` note) |

Production still has no data, so this change affected no salons or clients.

**Note:** staging was applied by another session at the same time this one
was preparing to. Before changing a database, check this log and the
project's migration history, so two sessions don't apply the same change.

---

## Before this log (12–14 Oct 2026)

Applied before this log existed. Supabase's history for these is
incomplete, because some were pasted into the SQL Editor:

| Change | How it was applied | In Supabase's history as |
| --- | --- | --- |
| Ansaa's 28 migrations, then `supabase/one-off/20261014-remove-ansaa-schema.sql` | SQL Editor | not recorded |
| `20261013170000_security_advisor_fixes` (Ansaa era, since replaced by the baseline) | Supabase connection | `20261013170000_security_advisor_fixes` |
| `20261014090000_baseline.sql` | SQL Editor | not recorded |
| `20261014100000_fk_indexes.sql` | Supabase connection | `20261014100000_fk_indexes` |
| `20261014190000_luxe_template.sql` | Supabase connection | `luxe_template` |

The repo's `supabase/migrations/` folder is the source of truth for what
the schema should be.
