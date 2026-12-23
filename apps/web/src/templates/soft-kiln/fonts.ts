import localFont from "next/font/local";

/**
 * Soft Kiln type. Averia Serif Libre is an average of many serif typefaces, so
 * every edge comes out slightly melted, like letters pressed into clay and
 * fired. It sets headings, service names and prices. Albert Sans does the rest.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const kilnDisplay = localFont({
  src: "../../fonts/averia-serif-libre-latin-700.woff2",
  variable: "--sk-font-display",
  weight: "700",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Georgia", "serif"],
});

export const kilnSans = localFont({
  src: "../../fonts/albert-sans-latin-100-900.woff2",
  variable: "--sk-font-sans",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
