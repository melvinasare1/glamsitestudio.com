/**
 * Screenshots of the template demos for the marketing homepage.
 *
 * The homepage used to render each featured template live (SitePreview),
 * which shipped every template's fonts, scripts and ~150 photos to every
 * visitor. It now shows these static screenshots instead. Re-run this after
 * changing a featured template's hero so the homepage stays in step:
 *
 *   npm i --no-save puppeteer-core
 *   CHROME_PATH=/path/to/chrome node scripts/capture-template-previews.mjs [baseUrl]
 *
 * baseUrl defaults to production; point it at a preview or `npm run dev:web`
 * (http://localhost:3000) to capture unreleased changes.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const base = process.argv[2] ?? "https://www.glamsitestudio.com";
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "../apps/web/public/marketing/templates");

// Keep in step with FEATURED_TEMPLATES (apps/web/src/components/marketing/nav.ts)
// and the phone in BookingShowcase.
const SHOTS = [
  { template: "atelier", width: 1280, height: 820, scale: 1, file: "atelier-desktop.webp" },
  { template: "exhibit", width: 1280, height: 820, scale: 1, file: "exhibit-desktop.webp" },
  { template: "lido", width: 1280, height: 820, scale: 1, file: "lido-desktop.webp" },
  { template: "atelier", width: 390, height: 780, scale: 2, file: "atelier-phone.webp" },
];

await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH,
  headless: true,
  args: ["--no-sandbox", "--hide-scrollbars"],
});
try {
  for (const shot of SHOTS) {
    const page = await browser.newPage();
    await page.setViewport({ width: shot.width, height: shot.height, deviceScaleFactor: shot.scale, isMobile: shot.width < 600 });
    await page.goto(`${base}/demo/${shot.template}`, { waitUntil: "networkidle0", timeout: 60_000 });
    // Drop the "You're viewing the … template" bar so the shot starts at the site's own header.
    await page.evaluate(() => {
      const bar = [...document.querySelectorAll("body div")].find((el) => el.textContent?.startsWith("You're viewing the"));
      bar?.remove();
      window.scrollTo(0, 0);
    });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((resolve) => setTimeout(resolve, 2500)); // entrance animations
    await page.screenshot({ path: path.join(out, shot.file), type: "webp", quality: 82 });
    console.log("saved", shot.file);
    await page.close();
  }
} finally {
  await browser.close();
}
