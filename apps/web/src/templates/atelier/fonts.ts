import { Archivo, Gloock } from "next/font/google";

/**
 * Atelier type: Gloock headlines (a high-contrast display serif with sturdy
 * strokes, so it stays legible on the brand colour and at menu-row sizes)
 * over Archivo, whose width axis gives the condensed caps used for labels,
 * prices and the menu's shade index. Body text stays Archivo.
 */
export const atelierSerif = Gloock({
  subsets: ["latin"],
  variable: "--at-font-serif",
  weight: "400",
  fallback: ["Didot", "Georgia", "serif"],
});

export const atelierSans = Archivo({
  subsets: ["latin"],
  variable: "--at-font-sans",
  axes: ["wdth"],
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
