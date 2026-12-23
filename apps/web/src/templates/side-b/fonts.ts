import localFont from "next/font/local";

/**
 * Side B type. Anybody is the voice: a squarish grotesque with the feel of
 * hi-fi faceplate lettering and a width axis (50–150%), so words in one
 * headline can run long or short like notes in a bar. Hanken Grotesk does
 * everything else.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const sideBDisplay = localFont({
  src: "../../fonts/anybody-latin-300-900.woff2",
  variable: "--sb-font-display",
  weight: "300 900",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  declarations: [{ prop: "font-stretch", value: "50% 150%" }],
  fallback: ["Eurostile", "Arial", "sans-serif"],
});

export const sideBSans = localFont({
  src: "../../fonts/hanken-grotesk-latin-300-800.woff2",
  variable: "--sb-font-sans",
  weight: "300 800",
  style: "normal",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
