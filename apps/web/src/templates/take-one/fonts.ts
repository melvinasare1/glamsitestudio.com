import localFont from "next/font/local";

/**
 * Take One type. Anybody is one variable family with a width axis from 50% to
 * 150%, so it does both jobs a film needs: stretched wide for title cards,
 * squeezed tall for the billing block. Hanken Grotesk does everything else.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const takeOneTitle = localFont({
  src: "../../fonts/anybody-latin-300-800.woff2",
  variable: "--to-font-title",
  weight: "300 800",
  style: "normal",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "50% 150%" }],
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Arial", "sans-serif"],
});

export const takeOneText = localFont({
  src: "../../fonts/hanken-grotesk-latin-300-800.woff2",
  variable: "--to-font-text",
  weight: "300 800",
  style: "normal",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
