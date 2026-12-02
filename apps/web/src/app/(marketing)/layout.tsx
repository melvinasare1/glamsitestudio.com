import localFont from "next/font/local";
import { Manrope } from "next/font/google";
import Header from "@/components/marketing/Header";
import { Footer } from "@/components/marketing/Footer";
import { PromoBanner } from "@/components/marketing/PromoBanner";

// Bold Manrope carries headlines and body; Instrument Serif italic is the
// editorial accent, one phrase per heading at most.
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "500", "600", "700", "800"] });

// Instrument Serif ships with the site (see src/fonts/README.md): Vercel
// builds couldn't reliably download it from Google Fonts.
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
    </div>
  );
}
