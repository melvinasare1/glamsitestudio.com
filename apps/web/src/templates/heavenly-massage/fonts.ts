import localFont from "next/font/local";

// Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
// download fonts from Google Fonts.

export const heavenlySerif = localFont({
  src: [
    { path: "../../fonts/playfair-display-latin-400-600.woff2", weight: "400 600", style: "normal" },
    { path: "../../fonts/playfair-display-latin-400-600-italic.woff2", weight: "400 600", style: "italic" },
  ],
  variable: "--hm-font-serif",
  display: "swap",
  fallback: ["Playfair Display", "Georgia", "serif"],
});

export const heavenlySans = localFont({
  src: "../../fonts/montserrat-latin-400-600.woff2",
  variable: "--hm-font-sans",
  weight: "400 600",
  style: "normal",
  display: "swap",
  fallback: ["Montserrat", "ui-sans-serif", "system-ui", "sans-serif"],
});
