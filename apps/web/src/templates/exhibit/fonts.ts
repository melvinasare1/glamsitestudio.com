import localFont from "next/font/local";

/**
 * Exhibit type. Familjen Grotesk is the wall vinyl: set huge and tight for
 * headlines, and plain for body copy. Fragment Mono (a Helvetica-derived
 * mono) is kept for catalogue data only: work numbers, durations, prices,
 * times. Never for prose.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const exhibitSans = localFont({
  src: "../../fonts/familjen-grotesk-latin-400-700.woff2",
  variable: "--ex-font-sans",
  weight: "400 700",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

export const exhibitMono = localFont({
  src: "../../fonts/fragment-mono-latin-400.woff2",
  variable: "--ex-font-mono",
  weight: "400",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["ui-monospace", "Menlo", "monospace"],
});
