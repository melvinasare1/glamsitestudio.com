# Glam Site Studios: follow-ups

Work deferred on purpose, with the trigger for building it. Only build an item
when its trigger is hit, or when we decide to. Keep resolved items, marked done.

## Deferred after stage 2

- **Opening hours save as delete-then-insert**, not one transaction. A failure
  between the two leaves no hours. Trigger: if it ever happens, move to a
  database function.
- **Custom-domain lookups in middleware hit the database on every request.**
  Trigger: first custom domain goes live; add caching.
- **Old Ansaa buckets** (`product-images`, `id-verification`) are empty and
  can be deleted in Supabase Storage. No trigger.

## Deferred after the email-only sign-up redesign

- **No way to upgrade hosting tier or add done-for-you design after
  launch.** Sign-up no longer asks for a plan, and launch is hard-coded to
  Basic ($1 for the first month). The Stripe Customer Portal's plan-switcher needs
  pre-configured Products/Prices, which this app doesn't use (Checkout
  builds prices inline with `price_data`) — so "Manage billing" won't
  actually offer an upgrade yet. Trigger: first owner asks to upgrade, or
  before stage 3's "10 paying sites" gate.
- **New owners get an auto-generated name and web address**
  (`"{email local-part}'s site"`, `{local-part}` or `{local-part}-xxxxxx`
  subdomain), since sign-up no longer asks for either. Name is editable on
  Business details; the subdomain isn't editable anywhere yet. Trigger:
  stage 4 self-serve domains, or sooner if it causes support requests.

## Deferred after booking phase 1

- **Losing a booking race leaves a client record** with no appointment (the
  client is saved before the time is claimed). Now visible as a "0 visits"
  row on the Customers page. Harmless; hide or clean up these rows if they
  turn out to be common enough to be noisy.
- **The booking page uses neutral colours** when an owner hasn't picked
  brand colours, not each template's own palette. Trigger: the second
  template design.
- **No visual template picker or per-template detail page** (like
  https://themes.shopify.com/themes/horizon/presets/horizon — preview
  image, what it offers, a demo link, price). With only Luxe shipped,
  there's nothing to compare yet. Trigger: the second template design.

- **True multi-page templates.** Every template today (Luxe, Salon, Barber)
  renders as one scrolling page at `/sites/[slug]`; `sections` only picks
  which blocks appear on that page, not separate URLs. The "Search &
  sharing" section's meta title/description already covers this one page.
  If a template ever splits into real routes (e.g. `/about`, `/services`),
  each page will need its own meta title/description, which `site-content.ts`
  doesn't support yet (one `seo` section per business, not per page).
  Trigger: first template that needs separate URLs per section.
- **Owner dashboard on the owner's own domain** (e.g. `dashboard.bellahair.co.uk`).
  Clients never see the dashboard, and sign-in emails would still have to go
  through `dashboard.glamsitestudio.com`, so it adds setup and support for
  little gain. Trigger: an agency or chain asks to resell under its own brand.
- **Live chat uses Tawk.to** (free), on the marketing site
  (`apps/web/src/components/marketing/TawkChat.tsx`) and in the dashboard
  (`apps/dashboard/src/app/(owner)/layout.tsx`), one property and one inbox
  (`packages/shared/src/support-chat.ts`). Replaced Tidio to save money while
  we learn whether chat is worth paying for. Trigger: enough chat volume to
  justify a paid tool or our own chat bot.

- **Booking dates: US style in demos only.** The template demos and the
  homepage walkthrough format dates as en-US ("Tuesday, November 4"); real
  sites keep en-GB (`DateLocale` in `packages/shared/src/booking.ts`).
  Trigger: owners ask for US dates, then derive it from `businesses.country`.
- **Done-for-you price isn't charged in Checkout.** The marketing page shows
  $99 ($49 until December 31, `DONE_FOR_YOU_*` in
  `packages/shared/src/billing.ts`), but sign-up Checkout has no done-for-you
  line item, so it's collected by hand. Trigger: first done-for-you sale.
- **Call-time picker removed from the contact form.** The marketing form
  (`apps/web/src/components/marketing/LeadForm.tsx`) now promises a reply
  within 5 minutes instead of asking for a UK-hours call slot. `/api/leads`
  still accepts an optional `callAt` and `packages/shared/src/call-slots.ts`
  is kept for it. Trigger: delete both if no form sends `callAt` by the next
  marketing-site change.

## Resolved

- **Done-for-you had no fulfillment flow.** The landing page's "done for
  you" lead form asked for an intake write-up and just said "we'll be in
  touch" — no call ever got booked, and leads were inserted with no
  notification, so nobody on the team knew to follow up. Fixed: the form
  (`apps/web/src/components/marketing/LeadForm.tsx`) now asks for a time to
  call instead of free-text details, picked from
  `callSlotOptions()` (`packages/shared/src/call-slots.ts`, weekdays, UK
  office hours, at least a day's notice — reuses `booking.ts`'s timezone
  helpers, not its per-business availability engine, since this is our own
  team's calendar, not a salon's). `/api/leads` validates the submitted
  time with `isValidCallSlot()` before storing it as `leads.call_at`
  (`supabase/migrations/20261108000000_leads_call_at.sql`) and emails
  `SUPPORT_INBOX_EMAIL` via the new `doneForYouCallEmail()` template
  (`packages/shared/src/email.ts`) so the booked time doesn't go unnoticed.

- **Draft preview.** Owners couldn't see their site until it was published,
  because public pages read as an anonymous visitor and `businesses_read`
  RLS only returns `status = 'live'` rows to anon. Fixed: every business
  gets a `preview_token` (uuid, `supabase/migrations/20261107000000_business_preview_token.sql`),
  and `apps/web/src/app/sites/[slug]/preview/[token]/page.tsx` renders the
  site via `loadDraftSite()` (`apps/web/src/lib/site.ts`), which uses the
  service-role client and checks the token instead of relying on RLS —
  `businesses_read` is unchanged, so anonymous visitors still only ever see
  live sites. The dashboard's publish panel links to this with a "Preview"
  button, before and after launch, whenever the site isn't live. The token
  is stripped from the `Business` object before it reaches a live site's
  own page (`loadSite`/`loadSections` in the same file), so it's never sent
  to a visitor's browser.

- **Two versions of the icon library** (`lucide-react` 1.x in the dashboard,
  0.408 in the site app) caused a hydration error on the dashboard header's
  menu icon on every login. Fixed: downgraded the dashboard to `^0.408.0`
  (`apps/dashboard/package.json`) to match the site app, the version already
  proven in this codebase; the `Icon`-suffixed names the dashboard uses
  (`ArrowDownIcon`, `CircleCheckIcon`, etc.) exist at 0.408.0 too, confirmed
  by a clean `tsc --noEmit` and `next build` on the dashboard.

- **Any owner could turn on Glam Site booking for free.** It should come
  with the booking add-on; the trigger (stage 3 billing) was hit but the
  gate was never built. Fixed: `business_billing.booking_addon` (already in
  the schema, defaulting to `false`) is now enforced — `saveBooking`
  (`apps/dashboard/src/app/(owner)/booking/actions.ts`) refuses `"glamsite"`
  mode unless it's on, and the Booking page's mode picker shows the option
  locked with a link to Billing. Owners turn it on from the new "Booking
  add-on" panel on the Billing page (`enableBookingAddon`/
  `disableBookingAddon`, `apps/dashboard/src/app/(owner)/billing/actions.ts`):
  $10/month as a second item on their existing hosting subscription, the
  same price_data-on-a-subscription-item approach `changeHostingTier`
  already uses. Businesses already using Glam Site booking before this
  shipped were grandfathered in by
  `supabase/migrations/20261106000000_booking_addon_gate.sql`, so nobody
  already relying on it lost it unannounced.
  **Superseded (December 2026):** booking is now included in every plan; see
  "Booking included in every plan" below.

- **Publishing wasn't tied to payment; sign-up was free and self-serve.**
  Both fixed together: sign-up creates a draft business for free (now on
  purpose, not as a placeholder), and launching it — making it public — is
  the one action gated on the $1 first-month Checkout (`startLaunchCheckout`,
  `setPublished`).

- **Server pages showed cached database reads.** Next.js cached the GET
  requests made by the Supabase clients, so a page could show an appointment
  as booked after it was cancelled. Both server clients now always read live
  data (fixed with booking phase 1).

- **RLS performance warnings and the unindexed foreign key** from the Ansaa
  schema: gone with the stage 2 baseline (policies use `(select auth.uid())`;
  composite foreign keys indexed in `20261014100000_fk_indexes.sql`).

- **Account takeover via sign-up's magic link.** `startSignup` used to
  redeem the admin-generated magic link server-side in the same request,
  for any email — including one that already had an account. Anyone who
  knew a salon owner's email, without access to their inbox, could get
  signed into that owner's dashboard: client PII, booking settings, Stripe
  billing and Connect payout config. Fixed: GoTrue's `verification_type`
  tells us whether the email is brand-new (`"signup"`, safe to redeem
  immediately since nobody can be impersonated) or already has an account
  (`"magiclink"`); for the latter we now only email the sign-in link, via
  Resend, and require it to be opened from the recipient's own inbox before
  a session is created.

- **Password reset still relied on Supabase's unconfigured email sender.**
  `resetPasswordForEmail` on `/login` sent through Supabase Auth's own
  mailer, which (per docs/infrastructure.md) only reaches project team
  members until SMTP is hand-configured in the Supabase dashboard. Fixed
  the same way sign-up's sign-in link works: `requestPasswordReset`
  (`login/actions.ts`) generates the recovery link itself
  (`admin.auth.admin.generateLink`) and emails it through Resend, so it no
  longer depends on that dashboard setting. The support ticket route was
  also moved off a direct `resend` SDK call onto the same shared
  `sendEmail()` helper, so every outgoing email in the app now goes through
  one path.

- **No rate limit on the public booking API** (and contact/leads/support).
  Added a Postgres-backed fixed-window limiter (`check_rate_limit()`,
  `supabase/migrations/20261105000000_rate_limits.sql`, called via
  `@glamsite/shared/rate-limit`) keyed by IP for the public routes and by
  user id for the authenticated support route. An in-memory counter
  wouldn't work across Vercel's serverless instances, so this uses the
  database every instance already shares.

---

## Deferred during the retail/3D try-on add-on

- **No `product_variants` table (colour/length options).** `products` has a
  single price and no variant dimension; `order_items` snapshots directly
  against a product. Trigger: the first product that actually needs more
  than one price/option (e.g. a wig sold in several lengths) — add the table
  then, rather than guessing its shape now.
- **No GLB upload in the dashboard.** A product's `model_url` is a plain
  text field pointing at a file an artist already placed under
  `apps/web/public/models/wigs/<slug>/wig.glb` (see `docs/3d-asset-spec.md`).
  There's no upload-and-validate UI, and no per-business Storage bucket for
  3D assets yet. Trigger: the first business owner who needs to add their
  own wig model without a developer doing it by hand.

---

## How to add a gap

When something is deferred on purpose, append it here rather than leaving it
in a chat. Include:

1. **What** is missing (one sentence).
2. **Why** it is deferred (tiny scale, waiting on a decision, blocked on X).
3. **Trigger** to build it, if there is one. If there isn't, say so.

Keep resolved items in place and mark them done, so we don't rediscover them.

## Deferred after the Atelier template

- ~~**Atelier's catalogue row isn't in staging or production yet.**~~ Done
  1 Dec 2026: applied to both (see `docs/database-changes.md`).
- ~~**Atelier isn't on the marketing home page or footer.**~~ Done
  1 Dec 2026: the home page now shows all six templates, 3 to a row.
- **Home page cards that look unfinished:** Wig Boutique's demo has no wig
  photos yet (`docs/hair-studio-demo-photos.md`). Barbershop, which still
  renders the plain starter layout, left the home page on 1 Dec 2026.
  Trigger: before promoting Wig Boutique, or returning Barbershop.
- **"View all templates" on the home page links to `/demo/salon`**, though
  every template now shows in the gallery above it. Trigger: next home page
  edit; point it at `#templates` or remove it.
- **Atelier demo photos are hot-linked from Unsplash's CDN** (free licence).
  Trigger: if Unsplash ever removes one, or we want a gallery thumbnail
  rendered from the demo; then copy a set into `public/templates/atelier/`.
- **"Book with {stylist}" opens the general booking link**; it can't
  preselect the stylist. Trigger: platform booking (`/book`) accepts a staff
  id in the URL.

## Deferred after the Exhibit template

- ~~**Exhibit's catalogue row isn't in staging or production yet.**~~ Done
  1 Dec 2026: applied to both (see `docs/database-changes.md`).
- ~~**Exhibit isn't on the marketing home page or footer.**~~ Done
  1 Dec 2026: "Gallery Hair Studio" (Exhibit) replaced Barbershop in the home
  page gallery and the marketing footer. Barber stays selectable in the
  dashboard and at `/demo/barber`.
- **Exhibit demo photos are hot-linked from Unsplash's CDN** (free licence,
  none shared with Atelier). Same trigger as Atelier's.
- **The services hang heading ("What we do") is fixed template copy**, not
  an owner field, like Atelier's "What we're known for". Trigger: an owner
  asks to rename it; then it needs a shared schema field, not a template one.

## Deferred after the Lido template

- **Lido's catalogue row isn't in staging or production yet.** Trigger: the
  owner approves applying `20261201230000_lido_template` (staging first).
- **Lido isn't on the marketing home page or footer.** The home page shows six
  templates, 3 to a row. Trigger: decide which template it replaces there.
- **Lido demo photos are hot-linked from Unsplash's CDN** (free licence, none
  shared with another demo). Same trigger as Atelier's.
- **The signature services heading ("What we're good at") is fixed template
  copy**, like Exhibit's "What we do". Trigger: an owner asks to rename it.
- **A full gallery lends its first photo to Lido's hero "window"** (7 or more
  photos), since the schema has only one hero photo. Trigger: an owner wants a
  different photo there; then it needs a shared hero field.
- **Lido redesign (2 Dec 2026):** the first build's tile walls, tile buttons
  and checkerboards were replaced; tiles now appear only as one slim tile row
  under the hero photos and at the close. In stitched full-page screenshots
  the map panel shows blank (headless Chrome and cross-site iframes); check
  the map in a viewport shot or a real browser.

## Deferred after the Curl Assembly template

- **Curl Assembly is in the dashboard list (21 Dec 2026) but not a launch
  template**, so owners can switch to it from /templates, but no new site
  starts on it. Trigger: the owner wants new sites to start on it; add it to
  `LAUNCH_TEMPLATE_IDS`.
- **Curl Assembly isn't on the marketing home page.** It needs a
  `curl-assembly-desktop.webp` preview and a decision on which featured
  template it replaces. Trigger: same as Lido's.
- **Curl Assembly demo photos are hot-linked from Unsplash's CDN** (free
  licence, none shared with another demo). Same trigger as Atelier's.
- **The demo's services, prices, hours, team and policies are the Atelier
  demo's, re-keyed**, so both demos quote the same prices and stylist names.
  Trigger: a real curl salon's price list replaces them.
- **Department names ("Editor's letter", "The field guide", "Letters"…) are
  fixed template copy**, like Exhibit's "What we do". Trigger: an owner asks
  to rename one; then it needs a shared schema field, not a template one.

## Deferred after the Side B template

- **Side B is in the dashboard list but not a launch template**, so owners can
  switch to it from /templates, but no new site starts on it. Trigger: the
  owner wants new sites to start on it; add it to `LAUNCH_TEMPLATE_IDS`.
- **Side B isn't on the marketing home page.** Trigger: same as Lido's.
- **Side B demo photos are hot-linked from Unsplash's CDN** (free licence,
  Unsplash+ excluded, none shared with another demo). Same trigger as
  Atelier's.
- **The demo team has no photos on purpose**, so no stock face stands in for a
  stylist. Trigger: a real salon supplies team photos.

## Deferred after the Sundown Club template

- **Sundown Club is in the dashboard list (21 Dec 2026) but not a launch
  template**, so owners can switch to it from /templates, but no new site
  starts on it. Trigger: the owner wants new sites to start on it; add it to
  `LAUNCH_TEMPLATE_IDS`.
- **Sundown Club isn't on the marketing home page.** It needs a
  `sundown-club-desktop.webp` preview and a decision on which featured
  template it replaces. Trigger: same as Lido's.
- **Sundown Club demo photos are hot-linked from Unsplash's CDN** (free
  licence, Unsplash+ excluded, none shared with another demo). Same trigger
  as Atelier's.
- **The demo's nail menu, prices, team and hours are written for the demo.**
  There was no nail studio demo to borrow from, so they are plausible sample
  values in USD, not a real studio's price list. Trigger: a real nail studio's
  price list replaces them.
- **The demo team has no photos on purpose**: the template shows initials on
  a coloured disc, so no stock face stands in for a nail tech. Trigger: a real
  studio supplies team photos.
- **Section kickers ("About the club", "Guest reviews", "Questions"…) and the
  hero's "This way to…" are fixed template copy**, like Exhibit's "What we
  do". Trigger: an owner asks to rename one; then it needs a shared schema
  field, not a template one.

## Deferred after the Color Study template

- **Color Study isn't in the dashboard list yet.** Owners can't save it until
  its row is in `public.templates` (`20261223180000_color_study_template`).
  Trigger: the migration is applied to staging and production; then add
  `color-study` to `DASHBOARD_TEMPLATE_IDS`, and to `LAUNCH_TEMPLATE_IDS` if new
  sites should start on it.
- **Color Study isn't on the marketing home page.** It needs a
  `color-study-desktop.webp` preview and a decision on which featured template
  it replaces. Trigger: same as Lido's.
- **Color Study demo photos are hot-linked from Unsplash's CDN** (free
  license, Unsplash+ excluded, none shared with another demo). Same trigger as
  Atelier's.
- **The demo's services, prices, hours, team names and policies come from the
  Atelier demo in code**, so a change there shows in both. Trigger: a real
  color salon's price list replaces them.
- **"Ask for", "Not sure what your color needs?" and "Something else on your
  mind?" are fixed template copy.** Trigger: an owner asks to change one; then
  it needs a shared schema field, not a template one.

## Deferred after the Fresh Pair template

- **Fresh Pair isn't in the dashboard list yet.** Owners can't save it until
  its row is in `public.templates` (`20261223230000_fresh_pair_template`).
  Trigger: the migration is applied to staging and production; then add
  `fresh-pair` to `DASHBOARD_TEMPLATE_IDS`, and to `LAUNCH_TEMPLATE_IDS` if new
  sites should start on it.
- **Fresh Pair isn't on the marketing home page.** Trigger: same as Lido's.
- **Fresh Pair demo photos are hot-linked from Unsplash's CDN** (free license,
  Unsplash+ excluded, none shared with another demo). Same trigger as
  Atelier's.
- **The demo's prices, times, team names and hours come from the Sundown Club
  demo in code**, so a change there shows in both. Trigger: a real nail
  studio's price list replaces them.
- **Booking takes one service at a time**, so the label can't add nail art to
  a manicure and book both. Trigger: booking supports several services in one
  appointment.
- **"Pick a colorway", "The swatches beside each set…" and "Not sure what to
  pick?" are fixed template copy.** Trigger: an owner asks to change one; then
  it needs a shared schema field, not a template one.

## Booking included in every plan (December 2026)

Glam Site booking (online booking, service and staff selection,
appointments, clients, deposits and payments through Stripe Connect,
discount codes, referrals) is no longer a $10/month add-on. The entitlement
lives in `canUseGlamSiteBooking` (`packages/shared/src/billing.ts`) and is
true for every tier; `saveBooking` and the Booking page read it. The 1%
platform fee on booking payments is unchanged (`bookingPaymentIntentData`).
The add-on can't be bought any more (`enableBookingAddon` is gone).

No database or Stripe changes were made. `business_billing.booking_addon`
and `stripe_booking_addon_item_id` stay as legacy columns: nothing gates on
them, and the interval switch still re-prices an existing add-on item so a
legacy subscriber's subscription can't break.

When this shipped, nobody was paying for the add-on: production had no
businesses, and staging had one grandfathered `booking_addon = true` row
with no Stripe item.

- **Legacy add-on subscribers keep paying until they remove it.** An owner
  with `stripe_booking_addon_item_id` set sees a notice on Billing and can
  remove the charge themselves (`removeLegacyBookingAddon`, prorated
  credit). We deliberately don't remove it automatically. Trigger: if any
  live subscriber ever has the item, decide whether to remove it for them
  with a one-off script (and whether to refund the unused part) and email
  them first.
- **The homepage add-ons** (SMS & Reminders, Reviews & Reputation,
  Marketing Campaigns, Loyalty & Rewards) are shown without a "coming soon"
  label and with a "Get started for $1" button to sign-up, but none of them
  exists in the product yet and none has a price or checkout. Trigger: the
  first one is built; give it a price in `shared/billing` and a dashboard
  purchase flow.
- **External booking links are no longer promoted** on the homepage; the
  "My booking page" option still works in the dashboard for anyone already
  using it. Trigger: decide whether to retire it.
- **The legacy columns could be dropped** once no row has an add-on item.
  Trigger: tidy-up pass; needs a migration and rollback.

## From the booking reliability audit (Dec 2026)

See `docs/booking-reliability-audit.md`.

- **Rescheduling isn't built.** Clients can only cancel and rebook, and
  owners can only cancel. When it's built, change `starts_at` and `ends_at`
  on the same row in one update. The exclusion constraint then checks the
  new time atomically, the old time frees in the same statement, and the
  deposit stays attached. Clients should go through the availability
  engine. Trigger: an owner or client asks to move an appointment.
- **Concurrency test against a real Postgres.** PGlite runs inserts one at
  a time. Trigger: the buffer migration is on staging; then fire parallel
  inserts at the same staff and time there.
- **Closures and time off aren't enforced by the database.** An owner adding
  time off at the same moment a client books can let that booking through.
  Trigger: an owner reports a booking inside a closure.
- **Failed automatic refunds don't alert anyone.** Trigger: the first
  `refund … failed` log line.


## Deferred after the switch to direct charges (7 Dec 2026)

- **Connect onboarding is a redirect, not embedded.** Salons finish Stripe
  onboarding on a Stripe-hosted page (`accountLinks`), where Stripe recommends
  its embedded onboarding component inside our dashboard. Works as it is.
  Trigger: owners drop off during onboarding, or ask to stay in the dashboard.
- **Salons get the Express dashboard, not the full Stripe Dashboard.**
  Stripe's default for software platforms like ours is the full dashboard
  (owners can set their own Radar rules, invoices, reports). The dashboard
  type is set when an account is created, so changing it means new accounts.
  Trigger: an owner needs something only the full dashboard offers.
- **No handling for delayed payment methods.** Checkout's
  `checkout.session.async_payment_succeeded`/`_failed` aren't handled; card
  payments are the only method salons take today. Trigger: turning on a bank
  debit or other delayed method on salon checkouts.

## Deferred from WhatsApp deposits (15 Dec 2026)

- **No dashboard field for the WhatsApp payment number.** It's set directly
  in `booking_settings.whatsapp_payment_number` (Q90s Beauty & Spa only).
  Trigger: a second salon needs manual deposits, or an owner wants to change it.
- **Stripe wins over WhatsApp, but the booking form doesn't know.** If a salon
  has both a WhatsApp number and a Stripe account that can take charges, the
  form says "pay on WhatsApp" and the API then sends the client to Stripe
  Checkout. Trigger: a salon with a WhatsApp number connects Stripe.
- **Unpaid WhatsApp bookings are never released.** They stay pending until the
  owner confirms or cancels them. Trigger: an owner reports unpaid holds.

## Deferred from the footer logo (15 Dec 2026)

- **Hair Studio, Exhibit and Starter ignore the footer logo.** Their footers
  don't show the business name or logo today, so there was nothing to swap.
  Trigger: an owner on one of those templates sets a footer logo and asks why
  it doesn't show.


## Deferred after AI look credits

- **No credit history list.** The billing page shows the balance only, not
  each top-up and look. Trigger: first owner asks where credits went.
- **No refunds of unused credits.** Credits don't expire and aren't
  refundable through the dashboard. Trigger: first refund request.

## Deferred after "Create look"

- **Spins assume the video is exactly one turn.** Frames are spread evenly
  over the whole clip; if a model turns more or less than 360° the spin
  jumps where it loops. The owner previews before approving. Trigger:
  owners discard spins for this; then find the loop point by comparing
  frames with frame 0.
- **A spin left mid-cut stays open.** If the owner closes the page while
  frames are uploading, the job resumes on the next visit; if they never
  come back, it stays `working` with its credit spent. Trigger: such jobs
  show up; then refund `working` spins older than a day on a schedule.
- **The demo's spins are still 8 angles.** Regenerate them as 36-frame
  orbit videos once the first real spin looks right.
- **Looks run inside the request** (up to 120 s). Trigger: timeouts in the
  logs; then move the job to a queue and poll its row.
- **Raw pictures stay in storage** next to the cut-outs. Trigger: storage
  cost matters; delete `*-raw.*` after a job finishes.

## Deferred after premium Hair Studio

- **The marketing site doesn't sell Hair Studio yet.** It's bought from the
  dashboard's Templates page; the home page gallery keeps its own list of
  launch templates. Trigger: Hair Studio demo is ready to show off.
- **No refunds of template purchases from the dashboard.** Refund in Stripe
  and delete the `template_purchases` row by hand. Trigger: first refund.

## Hidden until finished (December 2026)

- **Products and Orders are hidden in the dashboard.** The sidebar links are
  gone and both pages return 404 while `STORE_ENABLED` in
  `apps/dashboard/src/lib/store.ts` is false. The code and tables are
  untouched. AI credits (shown beside Products) is hidden with them. Trigger:
  the store is finished; set the flag to true.
- **Hair Studio is out of the dashboard template list.** It is no longer in
  `DASHBOARD_TEMPLATE_IDS`, so it can't be picked or bought; a site already on
  it keeps working and its /demo page still loads. Trigger: the template is
  finished; add it back to the list.

## Deferred after the Take One template

- **Take One isn't selectable in the dashboard yet.** Its catalogue row
  (`20261223210000_take_one_template.sql`) hasn't been applied, and picking a
  template without a row fails. Trigger: the owner approves it; apply the
  migration to staging then production, then add `take-one` to
  `DASHBOARD_TEMPLATE_IDS`.
- **Take One isn't on the marketing home page.** Trigger: same as Lido's.
- **Take One demo photos are hot-linked from Unsplash's CDN** (free licence,
  Unsplash+ excluded, none shared with another demo). Same trigger as
  Atelier's.
- **Take One's sluglines ("Int. The salon — Day") are fixed template copy.**
  Trigger: an owner asks to change one; then it needs a shared schema field.

## Deferred after the Petal Press template

- **Petal Press isn't selectable in the dashboard yet.** Its catalogue row
  (`20261223233000_petal_press_template.sql`) hasn't been applied, and picking
  a template without a row fails. Trigger: the owner approves it; apply the
  migration to staging then production, then add `petal-press` to
  `DASHBOARD_TEMPLATE_IDS`.
- **Petal Press isn't on the marketing home page.** Trigger: same as Lido's.
- **Petal Press demo photos are hot-linked from Unsplash's CDN** (free
  licence). Same trigger as Atelier's.
- **Sundown Club's sign lettering doesn't load in production builds.** Its
  `fonts.ts` lists `"Arial Black"` as a fallback, and the CSS minifier rewrites
  it to `Arial #000`, which makes the whole font list invalid (Color Study and
  Petal Press avoid the name for this reason). Trigger: next change to Sundown
  Club; remove `"Arial Black"` from the list.

## Deferred after the Platform Eight template

- **Platform Eight isn't selectable in the dashboard yet.** Its catalogue row
  (`20261223230000_platform_eight_template.sql`, position 16) hasn't been
  applied, and picking a template without a row fails. Trigger: the owner
  approves it; apply the migration to staging then production, then add
  `platform-eight` to `DASHBOARD_TEMPLATE_IDS`.
- **Platform Eight isn't on the marketing home page.** Trigger: same as Lido's.
- **Platform Eight demo photos are hot-linked from Unsplash's CDN** (free
  licence, Unsplash+ excluded, none shared with another demo). Same trigger as
  Atelier's.
- **Its services, prices, hours and team names are Sundown Club's sample
  data** with plain names. Trigger: a real nail studio's price list replaces
  them.
- **"Tap the arrow beside a service to book it" and "Not sure what to book?
  Ask us" are fixed template copy.** Trigger: an owner asks to change one; then
  it needs a shared schema field.

## Deferred after the Pivot template

- **Pivot isn't selectable in the dashboard yet.** Its catalogue row
  (`20261223234000_pivot_template.sql`, position 17) hasn't been applied, and
  picking a template without a row fails. Trigger: the owner approves it;
  apply the migration to staging then production, then add `pivot` to
  `DASHBOARD_TEMPLATE_IDS`.
- **Pivot isn't on the marketing home page.** Trigger: same as Lido's.
- **Pivot demo photos are hot-linked from Unsplash's CDN.** Trigger: when
  stable self-hosted demo imagery is needed.
- **Pivot's service menu, team, hours and reviews are illustrative sample
  content based on the shared nail demo.** Trigger: a real Pivot pilot replaces
  them.
