import localFont from "next/font/local";
import Header from "@/components/marketing/Header";
import { Footer } from "@/components/marketing/Footer";
import { PromoBanner } from "@/components/marketing/PromoBanner";
import { TawkChat } from "@/components/marketing/TawkChat";

// Bold Manrope carries headlines and body; Instrument Serif italic is the
// editorial accent, one phrase per heading at most.
// Self-hosted (see src/fonts/README.md): Vercel builds can't reliably
// download fonts from Google Fonts.
const sans = localFont({
  src: [
    { path: "../../fonts/manrope-latin-400-800.woff2", weight: "400 800", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
  fallback: ["Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
});

const editorial = localFont({
  src: [
    { path: "../../fonts/instrument-serif-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-editorial",
  display: "swap",
  fallback: ["Instrument Serif", "Georgia", "serif"],
});

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${sans.variable} ${editorial.variable} min-h-screen bg-ivory font-sans text-espresso`}>
      <PromoBanner />
      <Header />
      {children}
      <Footer />
      <TawkChat />
    </div>
  );
}
