import { test } from "node:test";
import assert from "node:assert/strict";
import { canCreateLook, lookPrompt } from "../src/looks.ts";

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
