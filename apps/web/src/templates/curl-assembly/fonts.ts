import localFont from "next/font/local";

/**
 * Curl Assembly type. Big Shoulders Display, drawn for the City of Chicago,
 * is the magazine's headline ink: the nameplate, cover lines, department
 * heads and prices. Newsreader, a text face with optical sizes, sets the
 * reading copy, decks and captions, the way a city paper would.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const caDisplay = localFont({
  src: "../../fonts/big-shoulders-display-latin-500-900.woff2",
  variable: "--ca-font-display",
  weight: "500 900",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Impact", "Arial Narrow", "sans-serif"],
});

export const caText = localFont({
  src: [
    { path: "../../fonts/newsreader-latin-400-700.woff2", weight: "400 700", style: "normal" },
    { path: "../../fonts/newsreader-latin-400-600-italic.woff2", weight: "400 600", style: "italic" },
  ],
  variable: "--ca-font-text",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Georgia", "serif"],
});
