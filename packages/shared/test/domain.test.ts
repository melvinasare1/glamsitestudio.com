// Unit tests for slug rules. Run with `npm run test:unit`.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { DEMO_SLUG, canBookOnline, isReservedSlug } from "../src/domain.ts";

test("the demo slug is reserved, so no real business can own it", () => {
  assert.equal(isReservedSlug(DEMO_SLUG), true);
});

test("booking APIs refuse the demo slug however it is written", () => {
  assert.equal(canBookOnline(DEMO_SLUG), false);
  assert.equal(canBookOnline(" Demo "), false);
  assert.equal(canBookOnline("DEMO"), false);
});

test("booking APIs refuse other reserved and empty slugs", () => {
  assert.equal(canBookOnline("admin"), false);
  assert.equal(canBookOnline(""), false);
  assert.equal(canBookOnline("   "), false);
});

test("ordinary business slugs can book online", () => {
  assert.equal(canBookOnline("bellas-hair"), true);
});
