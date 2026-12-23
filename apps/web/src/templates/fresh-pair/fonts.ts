import localFont from "next/font/local";

/**
 * Fresh Pair type. Unbounded is wide, round-cornered and heavy, like lettering
 * molded into rubber: headlines, service names and prices. Onest, a plain
 * open sans, does everything you read.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const freshPairMold = localFont({
  src: "../../fonts/unbounded-latin-400-900.woff2",
  variable: "--fp-font-mold",
  weight: "400 900",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Arial Black", "ui-sans-serif", "sans-serif"],
});

export const freshPairSans = localFont({
  src: "../../fonts/onest-latin-400-800.woff2",
  variable: "--fp-font-sans",
  weight: "400 800",
  style: "normal",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
