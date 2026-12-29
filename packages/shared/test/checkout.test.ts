// Unit tests for the product checkout rules. Run with `npm run test:unit`.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { addressLines, buildQuote, checkDetails, cleanItems, countryOptions, sameLines } from "../src/checkout.ts";

const good = {
  name: "Ama Mensah",
  email: "Ama@Example.com ",
  phone: "",
  line1: "12  Park Road",
  line2: "",
  city: "London",
  region: "",
  postcode: "N8 8TE",
  country: "gb",
};
const errorsFor = (changes: object) => checkDetails({ ...good, ...changes }).errors;
const A = "00000000-0000-4000-8000-00000000000a";
const B = "00000000-0000-4000-8000-00000000000b";

test("good details pass and are tidied", () => {
  const { details, errors } = checkDetails(good);
  assert.deepEqual(errors, {});
  assert.equal(details.email, "ama@example.com");
  assert.equal(details.line1, "12 Park Road");
  assert.equal(details.country, "GB");
});

test("each missing field gets its own message", () => {
  assert.deepEqual(Object.keys(checkDetails({ country: "GB" }).errors).sort(), ["city", "email", "line1", "name", "postcode"]);
  assert.ok(checkDetails(null).errors.country);
  assert.ok(errorsFor({ country: "ZZ" }).country);
});

test("phone is optional, but a given one must be complete", () => {
  assert.equal(errorsFor({ phone: "+44 (0)20 7946-0000" }).phone, undefined);
  assert.ok(errorsFor({ phone: "123" }).phone);
  assert.ok(errorsFor({ phone: "call me 02079460000" }).phone);
});

test("region and postal code follow the country", () => {
  assert.ok(errorsFor({ country: "US", postcode: "11233" }).region);
  assert.deepEqual(errorsFor({ country: "US", region: "NY", postcode: "11233" }), {});
  assert.ok(errorsFor({ country: "US", region: "NY", postcode: "N8 8TE" }).postcode);
  assert.ok(errorsFor({ postcode: "N8" }).postcode);
  assert.ok(errorsFor({ country: "FR", postcode: "" }).postcode);
  assert.deepEqual(errorsFor({ country: "GH", city: "Accra", postcode: "" }), {});
});

test("overlong and non-text values are refused, not stored", () => {
  assert.ok(errorsFor({ line1: "x".repeat(201) }).line1);
  assert.ok(errorsFor({ name: { evil: true } }).name);
});

test("the country list is complete and named", () => {
  const options = countryOptions();
  assert.equal(options.length, 244);
  assert.equal(options.find((option) => option.code === "GB")?.name, "United Kingdom");
});

test("address lines skip what is empty", () => {
  assert.deepEqual(addressLines(checkDetails(good).details, "United Kingdom"), ["12 Park Road", "London, N8 8TE", "United Kingdom"]);
});

test("a basket keeps only ids and sensible quantities", () => {
  assert.deepEqual(
    cleanItems([
      { productId: A, quantity: 2, priceCents: 1, name: "Free wig" },
      { productId: A.toUpperCase(), quantity: 3 },
      { productId: B, quantity: 9999 },
      { productId: "demo-1", quantity: 1 },
      null,
    ]),
    [
      { productId: A, quantity: 5 },
      { productId: B, quantity: 20 },
    ]
  );
  assert.deepEqual(cleanItems([{ productId: A, quantity: -4 }]), [{ productId: A, quantity: 1 }]);
  assert.deepEqual(cleanItems([{ productId: A, quantity: "lots" }]), [{ productId: A, quantity: 1 }]);
  assert.deepEqual(cleanItems("nope"), []);
});

test("totals come from the shop's products, and missing ones are reported", () => {
  const quote = buildQuote(
    [
      { productId: A, quantity: 3 },
      { productId: B, quantity: 1 },
    ],
    [{ id: A, name: "Bob wig", imageUrl: "", priceCents: 4999, deliveryFeeCents: 450 }],
    "GBP"
  );
  // One delivery fee for the product, not one for each of the three.
  assert.equal(quote.deliveryCents, 450);
  assert.equal(quote.totalCents, 15447);
  assert.equal(quote.subtotalCents, 14997);
  assert.deepEqual(quote.unavailableIds, [B]);
});

test("a saved order only matches the same products, prices and quantities", () => {
  const { lines } = buildQuote([{ productId: A, quantity: 2 }], [{ id: A, name: "Bob wig", imageUrl: "", priceCents: 4999, deliveryFeeCents: 0 }], "GBP");
  const saved = { productId: A, nameSnapshot: "Bob wig", priceCentsSnapshot: 4999, quantity: 2 };
  assert.equal(sameLines([saved], lines), true);
  assert.equal(sameLines([{ ...saved, quantity: 1 }], lines), false);
  assert.equal(sameLines([{ ...saved, priceCentsSnapshot: 100 }], lines), false);
  assert.equal(sameLines([saved, saved], lines), false);
});
