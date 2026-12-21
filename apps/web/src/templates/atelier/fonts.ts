import localFont from "next/font/local";

/**
 * Atelier type: Gloock headlines (a high-contrast display serif with sturdy
 * strokes, so it stays legible on the brand colour and at menu-row sizes)
 * over Archivo, whose width axis gives the condensed caps used for labels,
 * prices and the menu's shade index. Body text stays Archivo.
 *
 * Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
 * download fonts from Google Fonts.
 */
export const atelierSerif = localFont({
  src: "../../fonts/gloock-latin-400.woff2",
  variable: "--at-font-serif",
  weight: "400",
  style: "normal",
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["Didot", "Georgia", "serif"],
});

export const atelierSans = localFont({
  src: "../../fonts/archivo-latin-100-900.woff2",
  variable: "--at-font-sans",
  weight: "100 900",
  style: "normal",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  display: "swap",
  // Every site bundles every template, so preloading would fetch all their fonts. Unpreloaded, a page downloads only the fonts it uses.
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
