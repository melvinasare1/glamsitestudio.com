// Unit tests for the looks/add-ons split used by Hair Studio. Run with `npm run test:unit`.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isLookProduct, lookImage, splitLooks } from "../src/shop.ts";

const item = (category: string, thumbnailUrl = "/photo.jpg", spinFrames: string[] = []) => ({ category, thumbnailUrl, spinFrames });

test("a wig category in any case and wording is a look", () => {
  assert.equal(isLookProduct(item("Wigs")), true);
  assert.equal(isLookProduct(item("lace WIG")), true);
  assert.equal(isLookProduct(item("Human hair wigs")), true);
});

test("a wig with only a 360° spin is a look, shown by its front frame", () => {
  const spinOnly = item("Wigs", "", ["/spin-0.webp", "/spin-1.webp"]);
  assert.equal(isLookProduct(spinOnly), true);
  assert.equal(lookImage(spinOnly), "/spin-0.webp");
  assert.equal(lookImage(item("Wigs", "/photo.jpg", ["/spin-0.webp"])), "/photo.jpg");
});

test("a wig without a photo or spin is an add-on", () => {
  assert.equal(isLookProduct(item("Wigs", "")), false);
  assert.equal(isLookProduct(item("Wigs", "   ")), false);
});

test("non-wig products are add-ons", () => {
  assert.equal(isLookProduct(item("Hair care")), false);
  assert.equal(isLookProduct(item("")), false);
});

test("splitLooks keeps the original order within each group", () => {
  const products = [item("Wigs", "/a.jpg"), item("Hair care"), item("Wigs", "/b.jpg"), item("Wigs", "")];
  const { looks, addOns } = splitLooks(products);
  assert.deepEqual(looks.map((p) => p.thumbnailUrl), ["/a.jpg", "/b.jpg"]);
  assert.deepEqual(addOns, [products[1], products[3]]);
});
