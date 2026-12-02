import localFont from "next/font/local";
import { Playfair_Display } from "next/font/google";

/** Luxe type: Playfair Display headings, Montserrat body (from the Luxe style guide). */
export const luxeSerif = Playfair_Display({
  subsets: ["latin"],
  variable: "--lx-font-serif",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  fallback: ["Playfair Display", "Georgia", "serif"],
});

// Montserrat ships with the site (see src/fonts/README.md): Vercel builds
// couldn't reliably download it from Google Fonts.
export const luxeSans = localFont({
  src: "../../fonts/montserrat-latin-400-600.woff2",
  variable: "--lx-font-sans",
  weight: "400 600",
  style: "normal",
  display: "swap",
  fallback: ["Montserrat", "ui-sans-serif", "system-ui", "sans-serif"],
});
