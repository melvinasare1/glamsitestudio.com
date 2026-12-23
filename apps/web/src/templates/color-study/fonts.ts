import localFont from "next/font/local";

/**
 * Color Study type. Syne is the display face: its letters get wider as they
 * get heavier, like pigment loaded onto a brush, so names and headings feel
 * mixed rather than set. Instrument Sans, a precise and friendly sans, does
 * the measuring: prices, times and everything you read.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const studyDisplay = localFont({
  src: "../../fonts/syne-latin-500-800.woff2",
  variable: "--cs-font-display",
  weight: "500 800",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  // Not "Arial Black": the production CSS minifier rewrites "Black" to #000, which makes the whole font list invalid.
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const studySans = localFont({
  src: "../../fonts/instrument-sans-latin-400-700.woff2",
  variable: "--cs-font-sans",
  weight: "400 700",
  style: "normal",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
});
