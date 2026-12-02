import { Instrument_Serif, Manrope } from "next/font/google";
import Header from "@/components/marketing/Header";
import { Footer } from "@/components/marketing/Footer";
import { PromoBanner } from "@/components/marketing/PromoBanner";

// Bold Manrope carries headlines and body; Instrument Serif italic is the
// editorial accent, one phrase per heading at most.
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "500", "600", "700", "800"] });

const editorial = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-editorial",
  weight: "400",
  style: ["normal", "italic"],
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
