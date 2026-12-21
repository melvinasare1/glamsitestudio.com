// Unit tests for hosting-tier / platform-fee rules. Run with `npm run test:unit`.
import { strict as assert } from "node:assert";
import { afterEach, test } from "node:test";
import {
  bookingAddonPriceCents,
  firstMonthEndsAt,
  hostingPriceCents,
  isCancelReason,
  platformFeeCents,
  referredBusinessMonthlySpendCents,
  retentionOfferAvailable,
} from "../src/billing.ts";

afterEach(() => {
  delete process.env.PLATFORM_FEE_BPS;
});

test("platformFeeCents defaults to 1% when PLATFORM_FEE_BPS is unset", () => {
  delete process.env.PLATFORM_FEE_BPS;
  assert.equal(platformFeeCents(10000), 100);
});

test("platformFeeCents rounds to the nearest cent", () => {
  delete process.env.PLATFORM_FEE_BPS;
  assert.equal(platformFeeCents(2550), 26); // 25.5 rounds up
  assert.equal(platformFeeCents(2549), 25); // 25.49 rounds down
});

test("platformFeeCents reads the rate from the environment without a redeploy", () => {
  process.env.PLATFORM_FEE_BPS = "250"; // 2.5%
  assert.equal(platformFeeCents(10000), 250);
});

test("platformFeeCents is zero for a zero amount", () => {
  delete process.env.PLATFORM_FEE_BPS;
  assert.equal(platformFeeCents(0), 0);
});

test("yearly hosting is ten months' price", () => {
  assert.equal(hostingPriceCents("basic", "month"), 2200);
  assert.equal(hostingPriceCents("basic", "year"), 22000);
  assert.equal(hostingPriceCents("premium", "year"), 89000);
  assert.equal(bookingAddonPriceCents("year"), 10000);
});

test("yearly referral spend is spread across twelve months", () => {
  const billing = {
    hostingTier: "basic",
    billingInterval: "year",
    subscriptionStatus: "active",
    bookingAddon: false,
    stripeBookingAddonItemId: null,
  } as Parameters<typeof referredBusinessMonthlySpendCents>[0];
  assert.equal(referredBusinessMonthlySpendCents(billing), Math.round(22000 / 12));
  assert.equal(referredBusinessMonthlySpendCents({ ...billing, billingInterval: "month" }), 2200);
});

test("the retention offer is monthly-only and once", () => {
  const billing = {
    billingInterval: "month",
    retentionOfferUsedAt: null,
    cancelAtPeriodEnd: false,
  } as Parameters<typeof retentionOfferAvailable>[0];
  assert.equal(retentionOfferAvailable(billing), true);
  assert.equal(retentionOfferAvailable({ ...billing, billingInterval: "year" }), false);
  assert.equal(retentionOfferAvailable({ ...billing, retentionOfferUsedAt: "2026-12-07T00:00:00Z" }), false);
  assert.equal(isCancelReason("too_expensive"), true);
  assert.equal(isCancelReason("bored"), false);
});

test("firstMonthEndsAt is the same day next month, clamped to the month's end", () => {
  const at = (iso: string) => firstMonthEndsAt(new Date(iso));
  const ts = (iso: string) => Date.parse(iso) / 1000;
  assert.equal(at("2026-12-21T09:55:00Z"), ts("2027-01-21T09:55:00Z"));
  assert.equal(at("2027-01-31T12:00:00Z"), ts("2027-02-28T12:00:00Z"));
  assert.equal(at("2028-01-31T12:00:00Z"), ts("2028-02-29T12:00:00Z"));
  assert.equal(at("2027-03-31T00:00:00Z"), ts("2027-04-30T00:00:00Z"));
});
