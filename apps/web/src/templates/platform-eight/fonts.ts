import localFont from "next/font/local";

/**
 * Platform Eight type. Overpass, an open-source family drawn from American
 * road-sign lettering, does everything: black weight for signs, regular and
 * bold for reading. One family, because a wayfinding system has one voice.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const platformSign = localFont({
  src: "../../fonts/overpass-latin-300-900.woff2",
  variable: "--p8-font-sign",
  weight: "300 900",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Arial", "Helvetica", "sans-serif"],
});
