import localFont from "next/font/local";

/**
 * Heavenly Massage type. Instrument Serif is the voice: light, tall and
 * quiet, set large and low like a name painted on a treatment-room door.
 * Figtree carries everything else, including every time, length and price,
 * in tabular figures.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const heavenlySerif = localFont({
  src: [
    { path: "../../fonts/instrument-serif-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--hm-font-serif",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Georgia", "serif"],
});

export const heavenlySans = localFont({
  src: "../../fonts/figtree-latin-300-900.woff2",
  variable: "--hm-font-sans",
  weight: "300 900",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
