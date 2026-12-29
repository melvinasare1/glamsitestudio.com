// Booking is included in every plan (no $10 add-on). Run with `npm run test:unit`.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { afterEach, test } from "node:test";
import {
  bookingAddonPriceCents,
  salonPaymentIntentData,
  canUseExternalBookingLink,
  canUseGlamSiteBooking,
  hasLegacyBookingAddonCharge,
  HOSTING_TIERS,
  referredBusinessMonthlySpendCents,
} from "../src/billing.ts";

const repo = (path: string) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");

afterEach(() => {
  delete process.env.PLATFORM_FEE_BPS;
});

test("Glam Site booking is included on every hosting plan", () => {
  assert.deepEqual([...HOSTING_TIERS], ["basic", "popular", "premium"]);
  for (const tier of HOSTING_TIERS) assert.equal(canUseGlamSiteBooking(tier), true, tier);
});

test("an external booking link is free on every plan", () => {
  for (const tier of HOSTING_TIERS) assert.equal(canUseExternalBookingLink(tier), true, tier);
});

test("the separate booking subscription can't be bought any more", () => {
  const checkout = repo("apps/dashboard/src/app/(owner)/billing/actions.ts");
  assert.equal(checkout.includes("enableBookingAddon"), false, "the add-on can no longer be bought");
  assert.equal(checkout.includes("subscriptionItems.create"), false, "nothing adds a booking subscription item");
});

test("the dashboard no longer gates booking on the add-on flag", () => {
  const actions = repo("apps/dashboard/src/app/(owner)/booking/actions.ts");
  assert.equal(actions.includes("booking_addon"), false);
  assert.match(actions, /canUseGlamSiteBooking\(/);
  const form = repo("apps/dashboard/src/app/(owner)/booking/booking-form.tsx");
  assert.equal(form.includes("bookingAddon"), false, "the Glam Site booking option is never locked");
  assert.equal(form.includes("Add it from Billing"), false);
});

test("legacy add-on charge is spotted only while its Stripe item is still attached", () => {
  assert.equal(hasLegacyBookingAddonCharge({ stripeBookingAddonItemId: "si_123" }), true);
  assert.equal(hasLegacyBookingAddonCharge({ stripeBookingAddonItemId: null }), false);
});

test("referral spend counts a legacy add-on only when it's really billed", () => {
  const base = {
    hostingTier: "basic",
    billingInterval: "month",
    subscriptionStatus: "active",
    bookingAddon: true, // grandfathered flag, never billed
    stripeBookingAddonItemId: null,
  } as Parameters<typeof referredBusinessMonthlySpendCents>[0];
  assert.equal(referredBusinessMonthlySpendCents(base), 2200);
  assert.equal(referredBusinessMonthlySpendCents({ ...base, stripeBookingAddonItemId: "si_123" }), 3200);
  // Existing add-on items keep their price when switching interval.
  assert.equal(bookingAddonPriceCents("month"), 1000);
  assert.equal(bookingAddonPriceCents("year"), 10000);
});

test("salon payments are direct charges on the salon's account and keep the 1% platform fee", () => {
  delete process.env.PLATFORM_FEE_BPS;
  assert.deepEqual(salonPaymentIntentData(5000), { application_fee_amount: 50 });
  for (const path of ["apps/web/src/lib/booking.ts", "apps/web/src/lib/shop.ts"]) {
    const source = repo(path);
    // Alone, or spread first into a larger object (shop orders add where to deliver).
    assert.match(source, /payment_intent_data: (?:\{\s*\.\.\.)?salonPaymentIntentData\(/, path);
    assert.match(source, /onSalonAccount\(connectAccountId/, path);
    // A destination charge would make us the merchant of record again.
    assert.doesNotMatch(source, /transfer_data|on_behalf_of/, path);
  }
});
