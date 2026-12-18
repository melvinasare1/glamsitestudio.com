import localFont from "next/font/local";

/** Luxe type: Playfair Display headings, Montserrat body (from the Luxe style guide). */
// Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
// download fonts from Google Fonts.
export const luxeSerif = localFont({
  src: [
    { path: "../../fonts/playfair-display-latin-400-600.woff2", weight: "400 600", style: "normal" },
    { path: "../../fonts/playfair-display-latin-400-600-italic.woff2", weight: "400 600", style: "italic" },
  ],
  variable: "--lx-font-serif",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Playfair Display", "Georgia", "serif"],
});

export const luxeSans = localFont({
  src: "../../fonts/montserrat-latin-400-600.woff2",
  variable: "--lx-font-sans",
  weight: "400 600",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Montserrat", "ui-sans-serif", "system-ui", "sans-serif"],
});
