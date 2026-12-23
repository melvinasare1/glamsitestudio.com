import localFont from "next/font/local";

/**
 * Petal Press type. Londrina Solid is the hand-cut block letter: headlines,
 * names, packet titles and prices. Schibsted Grotesk does everything else.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const pressBlock = localFont({
  src: "../../fonts/londrina-solid-latin-900.woff2",
  variable: "--pp-font-block",
  weight: "900",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  // Not "Arial Black": the production CSS minifier rewrites "Black" to #000, which makes the whole font list invalid.
  fallback: ["Impact", "sans-serif"],
});

export const pressSans = localFont({
  src: "../../fonts/schibsted-grotesk-latin-400-800.woff2",
  variable: "--pp-font-sans",
  weight: "400 800",
  style: "normal",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
