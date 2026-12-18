import localFont from "next/font/local";

/**
 * Hair Studio type: a tall, narrow editorial serif for headings (the
 * fashion-configurator feel of the page) and Inter for everything you
 * read or tap.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const hairStudioSerif = localFont({
  src: [
    { path: "../../fonts/instrument-serif-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--hs-font-serif",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Instrument Serif", "Georgia", "serif"],
});

export const hairStudioSans = localFont({
  src: "../../fonts/inter-latin-400-600.woff2",
  variable: "--hs-font-sans",
  weight: "400 600",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
});
