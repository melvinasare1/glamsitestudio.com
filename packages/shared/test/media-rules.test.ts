// Every site and dashboard photo must be resized for the screen it is shown
// on, never served as the stored original. Run with `npm run test:unit`.
//
// A plain <img> has to take its src from a resizing helper (imageSources,
// logoSources, photoSources, previewSources, resizedUrl) or next/image's
// getImageProps; next/image's <Image> resizes on its own. This test reads
// the source of both apps and fails on an <img> that does neither, so a new
// template can't quietly ship full-size photos to phones.
import { strict as assert } from "node:assert";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const APPS = ["apps/web/src", "apps/dashboard/src"];

/** <img> elements whose src is already sized, with the reason. */
const ALLOWED: Record<string, string> = {
  // The 1x1 placeholder that keeps phones from fetching the desk photo.
  "apps/web/src/app/(marketing)/page.tsx": "src={BLANK_PIXEL}",
  // Frames are resizedUrl()s, so the preload and the <img> share one file.
  "apps/web/src/templates/hair-studio/SpinViewer.tsx": "src={src}",
  // Unsplash portraits with their own w/h/q parameters.
  "apps/web/src/components/marketing/BookingShowcase.tsx": "src={`${person.photoUrl}&w=96&h=96&q=60`}",
};

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return tsxFiles(path);
    return path.endsWith(".tsx") ? [path] : [];
  });
}

/** Each `<img …>` element's attributes, up to its closing `>`. */
function imgTags(source: string): string[] {
  const tags: string[] = [];
  const opener = /<img\s/g;
  let match: RegExpExecArray | null;
  while ((match = opener.exec(source))) {
    let depth = 0;
    let end = match.index;
    for (; end < source.length; end += 1) {
      const char = source[end];
      if (char === "{") depth += 1;
      else if (char === "}") depth -= 1;
      else if (char === ">" && depth === 0) break;
    }
    tags.push(source.slice(match.index, end + 1));
  }
  return tags;
}

test("every <img> on the sites and dashboard is served resized", () => {
  const offenders: string[] = [];
  for (const app of APPS) {
    for (const file of tsxFiles(join(ROOT, app))) {
      const path = relative(ROOT, file);
      const source = readFileSync(file, "utf8");
      for (const tag of imgTags(source)) {
        const spread = /\{\.\.\.\s*(\w+)/.exec(tag)?.[1] ?? "";
        const sized =
          /^(imageSources|logoSources|photoSources|previewSources|desktopProps|props)$/.test(spread) ||
          /src=\{resizedUrl\(/.test(tag) ||
          (ALLOWED[path] !== undefined && tag.includes(ALLOWED[path]));
        if (!sized) offenders.push(`${path}: ${tag.replace(/\s+/g, " ").slice(0, 120)}`);
      }
    }
  }
  assert.deepEqual(offenders, [], "Use imageSources/photoSources/previewSources (or next/image) for these:");
});

test("the phone hero <source> on every template is resized too", () => {
  const offenders: string[] = [];
  for (const file of tsxFiles(join(ROOT, "apps/web/src"))) {
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/<source\b[^>]*>/g)) {
      const tag = match[0];
      if (/srcSet=\{(mobileImage|image)\}/.test(tag)) offenders.push(`${relative(ROOT, file)}: ${tag}`);
    }
  }
  assert.deepEqual(offenders, []);
});
