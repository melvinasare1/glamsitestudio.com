import { Inter, Instrument_Serif } from "next/font/google";

/**
 * Hair Studio type: a tall, narrow editorial serif for headings (the
 * fashion-configurator feel of the page) and Inter for everything you
 * read or tap.
 */
export const hairStudioSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--hs-font-serif",
  weight: ["400"],
  style: ["normal", "italic"],
  fallback: ["Instrument Serif", "Georgia", "serif"],
});

export const hairStudioSans = Inter({
  subsets: ["latin"],
  variable: "--hs-font-sans",
  weight: ["400", "500", "600"],
  fallback: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
});
