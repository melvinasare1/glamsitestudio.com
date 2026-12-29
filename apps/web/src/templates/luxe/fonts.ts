import localFont from "next/font/local";

/**
 * Luxe type. Playfair is the successor to Playfair Display (Luxe's first
 * heading face) with an optical-size axis: fine and sharp in the headline,
 * sturdy at price-list size. Instrument Sans does everything else.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const luxeSerif = localFont({
  src: "../../fonts/playfair-latin-400.woff2",
  variable: "--lx-font-serif",
  weight: "400",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Playfair Display", "Georgia", "serif"],
});

export const luxeSans = localFont({
  src: "../../fonts/instrument-sans-latin-400-700.woff2",
  variable: "--lx-font-sans",
  weight: "400 700",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
