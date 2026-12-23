import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../../../", import.meta.url);

// An unregistered template silently renders the starter layout, so a bad merge
// can drop a design without breaking the build.
test("every template with its own folder is registered in the site renderer", () => {
  const registry = readFileSync(new URL("apps/web/src/templates/index.tsx", root), "utf8");
  const source = readFileSync(new URL("packages/shared/src/templates.ts", root), "utf8");
  const ids = [...source.matchAll(/^    id: "([a-z-]+)",$/gm)].map((match) => match[1]);
  assert.ok(ids.includes("atelier") && ids.length > 10, "template ids were not found in templates.ts");
  const missing = ids
    .filter((id) => existsSync(new URL(`apps/web/src/templates/${id}/`, root)))
    .filter((id) => !new RegExp(`^  "?${id}"?: (?!StarterSite)\\w+,$`, "m").test(registry));
  assert.deepEqual(missing, []);
});

// Supabase records migrations by their timestamp, so two can't share one.
test("no two migrations share a version", () => {
  const versions = readdirSync(new URL("supabase/migrations/", root))
    .filter((file) => file.endsWith(".sql"))
    .map((file) => file.slice(0, 14));
  assert.deepEqual(versions.filter((version, index) => versions.indexOf(version) !== index), []);
});
