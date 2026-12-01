import { Familjen_Grotesk, Fragment_Mono } from "next/font/google";

/**
 * Exhibit type. Familjen Grotesk is the wall vinyl: set huge and tight for
 * headlines, and plain for body copy. Fragment Mono (a Helvetica-derived
 * mono) is kept for catalogue data only: work numbers, durations, prices,
 * times. Never for prose.
 */
export const exhibitSans = Familjen_Grotesk({
  subsets: ["latin"],
  variable: "--ex-font-sans",
  weight: ["400", "500", "600", "700"],
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

export const exhibitMono = Fragment_Mono({
  subsets: ["latin"],
  variable: "--ex-font-mono",
  weight: "400",
  fallback: ["ui-monospace", "Menlo", "monospace"],
});
