import assert from "node:assert/strict";
import { test } from "node:test";
import { averageRating, publicReviews, readyToAskForReview } from "../src/reviews.ts";
import type { PlatformReview } from "../src/types.ts";

const review = (overrides: Partial<PlatformReview> = {}): PlatformReview => ({
  businessId: crypto.randomUUID(),
  rating: 5,
  quote: "Clients book while I'm working.",
  reviewerName: "Ama",
  reviewerRole: "Owner",
  sharePublicly: true,
  status: "approved",
  createdAt: "2026-12-01T00:00:00Z",
  updatedAt: "2026-12-01T00:00:00Z",
  ...overrides,
});

test("an owner is asked 14 days after their site first went live, not before", () => {
  const now = new Date("2026-12-17T12:00:00Z");
  assert.equal(readyToAskForReview(null, now), false);
  assert.equal(readyToAskForReview("2026-12-04T12:00:00Z", now), false);
  assert.equal(readyToAskForReview("2026-12-03T12:00:00Z", now), true);
  assert.equal(readyToAskForReview("not a date", now), false);
});

test("the home page shows nothing until 3 approved, shared reviews exist", () => {
  assert.deepEqual(publicReviews([review(), review()]), []);
  assert.deepEqual(publicReviews([review(), review(), review({ status: "pending" })]), []);
  assert.deepEqual(publicReviews([review(), review(), review({ sharePublicly: false })]), []);
  assert.equal(publicReviews([review(), review(), review({ status: "hidden" }), review()]).length, 3);
});

test("the average rating is rounded to one decimal place", () => {
  assert.equal(averageRating([]), 0);
  assert.equal(averageRating([review({ rating: 5 }), review({ rating: 4 }), review({ rating: 5 })]), 4.7);
});
