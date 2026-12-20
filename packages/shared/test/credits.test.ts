// Unit tests for AI look credit rules. Run with `npm run test:unit`.
import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  AI_CREDIT_TOP_UP_OPTIONS,
  AI_CREDIT_WELCOME_CENTS,
  creditBalanceCents,
  isValidTopUpCents,
  looksAffordable,
  usesAiCredits,
  creditEntryLabel,
} from "../src/credits.ts";

test("the balance is the sum of the ledger", () => {
  assert.equal(creditBalanceCents([]), 0);
  assert.equal(creditBalanceCents([{ amountCents: 500 }, { amountCents: -50 }, { amountCents: 50 }]), 500);
});

test("the $5 welcome credit pays for 10 looks at 50 cents", () => {
  assert.equal(looksAffordable(AI_CREDIT_WELCOME_CENTS), 10);
  assert.equal(looksAffordable(49), 0);
  assert.equal(looksAffordable(-100), 0);
});

test("top-ups start at $5, in whole dollars, up to $100", () => {
  assert.equal(isValidTopUpCents(400), false);
  assert.equal(isValidTopUpCents(500), true);
  assert.equal(isValidTopUpCents(550), false);
  assert.equal(isValidTopUpCents(10000), true);
  assert.equal(isValidTopUpCents(10100), false);
  assert.equal(isValidTopUpCents(Number.NaN), false);
  for (const option of AI_CREDIT_TOP_UP_OPTIONS) assert.equal(isValidTopUpCents(option), true);
});

test("only Hair Studio uses AI look credits", () => {
  assert.equal(usesAiCredits("hair-studio"), true);
  assert.equal(usesAiCredits("salon"), false);
});

test("credit history lines say what each entry was", () => {
  assert.equal(creditEntryLabel({ kind: "welcome", amountCents: 500 }), "Included with your template");
  assert.equal(creditEntryLabel({ kind: "top_up", amountCents: 1000 }), "Credits bought");
  assert.equal(creditEntryLabel({ kind: "look_charge", amountCents: -50, job: { kind: "look", productName: "Bob wig" } }), "Look for Bob wig");
  assert.equal(creditEntryLabel({ kind: "look_charge", amountCents: -150, job: { kind: "spin", productName: "Bob wig" } }), "360° spin for Bob wig");
  assert.equal(
    creditEntryLabel({ kind: "look_refund", amountCents: 150, job: { kind: "spin", productName: "Bob wig" } }),
    "Refund: 360° spin for Bob wig didn't work",
  );
  assert.equal(creditEntryLabel({ kind: "look_charge", amountCents: -50, job: null }), "AI look");
});
