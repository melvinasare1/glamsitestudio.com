import { Figtree, Shrikhand, Young_Serif } from "next/font/google";

/**
 * Lido type. Young Serif is the headline voice: soft, warm and a little
 * 1960s, like the café the salon moved into. Figtree does everything else,
 * from prices to paragraphs. Shrikhand is the painted shop sign, kept for the
 * wordmark and the closing line only.
 */
export const lidoSerif = Young_Serif({
  subsets: ["latin"],
  variable: "--lido-font-serif",
  weight: "400",
  fallback: ["Georgia", "serif"],
});

export const lidoSign = Shrikhand({
  subsets: ["latin"],
  variable: "--lido-font-sign",
  weight: "400",
  fallback: ["Georgia", "serif"],
});

export const lidoSans = Figtree({
  subsets: ["latin"],
  variable: "--lido-font-sans",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
