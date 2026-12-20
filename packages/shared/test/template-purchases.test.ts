import { test } from "node:test";
import assert from "node:assert/strict";
import { TEMPLATE_CHECKOUT_KIND, canUseTemplate, templatePurchaseProblem } from "../src/template-purchases.ts";

test("a premium template needs buying before a site can switch to it", () => {
  const hair = { templateId: "hair-studio", priceCents: 6000 };
  assert.equal(canUseTemplate({ ...hair, currentTemplateId: "atelier", ownedTemplateIds: [] }), false);
  assert.equal(canUseTemplate({ ...hair, currentTemplateId: "atelier", ownedTemplateIds: ["hair-studio"] }), true);
  assert.equal(canUseTemplate({ ...hair, currentTemplateId: "hair-studio", ownedTemplateIds: [] }), true);
  assert.equal(canUseTemplate({ templateId: "exhibit", priceCents: 0, currentTemplateId: "atelier", ownedTemplateIds: [] }), true);
});

test("only a paid session at the template's price counts as a purchase", () => {
  const good = {
    kind: TEMPLATE_CHECKOUT_KIND,
    businessId: "biz-1",
    templateId: "hair-studio",
    paymentStatus: "paid",
    amountTotal: 6000,
    currency: "usd",
  };
  assert.equal(templatePurchaseProblem(good, 6000), null);
  assert.equal(templatePurchaseProblem({ ...good, kind: "ai_credits" }, 6000), "not a template purchase");
  assert.equal(templatePurchaseProblem({ ...good, paymentStatus: "unpaid" }, 6000), "not paid yet");
  assert.equal(templatePurchaseProblem({ ...good, amountTotal: 100 }, 6000), "amount doesn't match the price");
  assert.equal(templatePurchaseProblem({ ...good, currency: "gbp" }, 6000), "amount doesn't match the price");
  assert.equal(templatePurchaseProblem({ ...good, templateId: "atelier" }, 0), "not a premium template");
  assert.equal(templatePurchaseProblem({ ...good, businessId: undefined }, 6000), "missing business or template");
});
