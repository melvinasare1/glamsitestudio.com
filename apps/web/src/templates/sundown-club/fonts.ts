import localFont from "next/font/local";

/**
 * Sundown Club type. Bowlby One is the resort sign: heavy, wide and a little
 * 1960s, used for headlines, prices and wayfinding plates. Yellowtail is the
 * motel-sign script, kept for the wordmark and a few small flourishes.
 * Outfit, a geometric sans, does everything else.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const sundownSign = localFont({
  src: "../../fonts/bowlby-one-latin-400.woff2",
  variable: "--sc-font-sign",
  weight: "400",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Arial Black", "Impact", "sans-serif"],
});

export const sundownScript = localFont({
  src: "../../fonts/yellowtail-latin-400.woff2",
  variable: "--sc-font-script",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
  fallback: ["Brush Script MT", "cursive"],
});

export const sundownSans = localFont({
  src: "../../fonts/outfit-latin-300-800.woff2",
  variable: "--sc-font-sans",
  weight: "300 800",
  style: "normal",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
