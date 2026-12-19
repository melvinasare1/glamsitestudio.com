import { test } from "node:test";
import assert from "node:assert/strict";
import { canCreateLook, framesBelongToBusiness, lookPrompt, spinPrompt } from "../src/looks.ts";

test("a look needs an uploaded photo to start from", () => {
  assert.equal(canCreateLook({ thumbnailUrl: "https://x.supabase.co/storage/v1/object/public/site-media/a.webp" }), true);
  assert.equal(canCreateLook({ thumbnailUrl: "" }), false);
  assert.equal(canCreateLook({ thumbnailUrl: "/templates/hair-studio/bob/look.webp" }), false);
});

test("the look prompt names the product and asks for a plain background", () => {
  const prompt = lookPrompt("  Bob wig  ");
  assert.match(prompt, /"Bob wig"/);
  assert.match(prompt, /plain light grey seamless studio background/i);
  assert.match(lookPrompt(""), /"this wig"/);
});

test("the spin prompt asks for one full orbit with the model standing still", () => {
  const prompt = spinPrompt("Bob wig");
  assert.match(prompt, /360-degree orbit/);
  assert.match(prompt, /only the camera moves/);
  assert.match(prompt, /"Bob wig"/);
});

test("spin frames must live in the business's own media folder", () => {
  const base = "https://abc.supabase.co";
  const own = (name: string) => `${base}/storage/v1/object/public/site-media/biz-1/${name}`;
  assert.equal(framesBelongToBusiness([own("a.webp"), own("b.webp")], base + "/", "biz-1"), true);
  assert.equal(framesBelongToBusiness([], base, "biz-1"), false);
  assert.equal(framesBelongToBusiness([own("a.webp"), `${base}/storage/v1/object/public/site-media/biz-2/a.webp`], base, "biz-1"), false);
  assert.equal(framesBelongToBusiness([own("../biz-2/a.webp")], base, "biz-1"), false);
  assert.equal(framesBelongToBusiness(["https://evil.test/a.webp"], base, "biz-1"), false);
});
