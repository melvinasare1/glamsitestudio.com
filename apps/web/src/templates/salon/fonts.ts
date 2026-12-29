import localFont from "next/font/local";

/**
 * Salon type: a confident modern grotesque for headings (the "modern"
 * brand-font choice), distinct from Luxe and Heavenly Massage (both Playfair
 * Display). Fraunces covers the "elegant" choice with its own distinct serif
 * so owners who pick it get genuinely different headings, not a relabelled
 * version of the default. Instrument Sans for body copy throughout: plainer than
 * the headings, but with the same slightly squared shapes.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const salonHeading = localFont({
  src: "../../fonts/bricolage-grotesque-latin-500-800.woff2",
  variable: "--sl-font-heading",
  weight: "500 800",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Bricolage Grotesque", "ui-sans-serif", "system-ui", "sans-serif"],
});

export const salonSerif = localFont({
  src: [
    { path: "../../fonts/fraunces-latin-500-600.woff2", weight: "500 600", style: "normal" },
    { path: "../../fonts/fraunces-latin-500-600-italic.woff2", weight: "500 600", style: "italic" },
  ],
  variable: "--sl-font-serif",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Fraunces", "Georgia", "serif"],
});

export const salonSans = localFont({
  src: "../../fonts/instrument-sans-latin-400-700.woff2",
  variable: "--sl-font-sans",
  weight: "400 700",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Instrument Sans", "ui-sans-serif", "system-ui", "sans-serif"],
});
