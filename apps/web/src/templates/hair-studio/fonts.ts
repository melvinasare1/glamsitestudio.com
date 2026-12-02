import localFont from "next/font/local";
import { Inter } from "next/font/google";

/**
 * Hair Studio type: a tall, narrow editorial serif for headings (the
 * fashion-configurator feel of the page) and Inter for everything you
 * read or tap.
 */
// Instrument Serif ships with the site (see src/fonts/README.md): Vercel
// builds couldn't reliably download it from Google Fonts.
export const hairStudioSerif = localFont({
  src: [
    { path: "../../fonts/instrument-serif-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--hs-font-serif",
  display: "swap",
  fallback: ["Instrument Serif", "Georgia", "serif"],
});

export const hairStudioSans = Inter({
  subsets: ["latin"],
  variable: "--hs-font-sans",
  weight: ["400", "500", "600"],
  fallback: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
});
