import { Bricolage_Grotesque, Fraunces, Inter } from "next/font/google";

/**
 * Salon type: a confident modern grotesque for headings (the "modern"
 * brand-font choice), distinct from Luxe and Heavenly Massage (both Playfair
 * Display). Fraunces covers the "elegant" choice with its own distinct serif
 * so owners who pick it get genuinely different headings, not a relabelled
 * version of the default. Inter for body copy throughout.
 */
export const salonHeading = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--sl-font-heading",
  weight: ["500", "600", "700", "800"],
  fallback: ["Bricolage Grotesque", "ui-sans-serif", "system-ui", "sans-serif"],
});

export const salonSerif = Fraunces({
  subsets: ["latin"],
  variable: "--sl-font-serif",
  weight: ["500", "600"],
  style: ["normal", "italic"],
  fallback: ["Fraunces", "Georgia", "serif"],
});

export const salonSans = Inter({
  subsets: ["latin"],
  variable: "--sl-font-sans",
  weight: ["400", "500", "600"],
  fallback: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
});
