// Every demo shows a photo for every team member, no portrait is used twice,
// and each one has its source in docs/team-photos.md. Run with `npm run test:unit`.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";

// demo.ts imports its neighbours without a file extension, which Node needs.
registerHooks({
  resolve(specifier, context, next) {
    return next(/^\.\/[\w-]+$/.test(specifier) ? `${specifier}.ts` : specifier, context);
  },
});

const { demoSiteData } = await import("../src/demo.ts");
const { TEMPLATES } = await import("../src/templates.ts");
const root = new URL("../../../", import.meta.url);

const staff = TEMPLATES.flatMap(({ id }) => demoSiteData(id).staff.map((person) => ({ template: id, ...person })));

test("every demo team member has their own photo", () => {
  assert.ok(staff.length > 0);
  assert.deepEqual(staff.filter((person) => !person.photoUrl).map((person) => `${person.template}: ${person.name}`), []);
  const photos = staff.map((person) => person.photoUrl.split("?")[0]);
  assert.deepEqual(photos.filter((photo, index) => photos.indexOf(photo) !== index), []);
});

test("every teamPhoto() has its source and licence recorded", () => {
  const source = readFileSync(new URL("packages/shared/src/demo.ts", root), "utf8");
  const record = readFileSync(new URL("docs/team-photos.md", root), "utf8");
  const ids = [...source.matchAll(/teamPhoto\("([\w-]+)"\)/g)].map((match) => match[1]);
  assert.ok(ids.length > 0);
  assert.deepEqual(ids.filter((id) => !record.includes(id)), []);
});
