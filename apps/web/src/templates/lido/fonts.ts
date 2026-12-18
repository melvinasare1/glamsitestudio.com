import localFont from "next/font/local";

/**
 * Lido type. Young Serif is the headline voice: soft, warm and a little
 * 1960s, like the café the salon moved into. Figtree does everything else,
 * from prices to paragraphs. Shrikhand is the painted shop sign, kept for the
 * wordmark and the closing line only.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const lidoSerif = localFont({
  src: "../../fonts/young-serif-latin-400.woff2",
  variable: "--lido-font-serif",
  weight: "400",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Georgia", "serif"],
});

export const lidoSign = localFont({
  src: "../../fonts/shrikhand-latin-400.woff2",
  variable: "--lido-font-sign",
  weight: "400",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Georgia", "serif"],
});

export const lidoSans = localFont({
  src: "../../fonts/figtree-latin-300-900.woff2",
  variable: "--lido-font-sans",
  weight: "300 900",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
