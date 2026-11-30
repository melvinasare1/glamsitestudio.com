import { Playfair_Display, Manrope } from "next/font/google";
import Header from "@/components/marketing/Header";
import { Footer } from "@/components/marketing/Footer";
import { PromoBanner } from "@/components/marketing/PromoBanner";

const didone = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-didone",
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
  fallback: ["Didot", "Bodoni 72", "Georgia", "serif"],
});

const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "500", "600", "700"] });

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${didone.variable} ${sans.variable} min-h-screen bg-porcelain font-sans text-plum`}>
      <PromoBanner />
      <Header />
      {children}
      <Footer />
    </div>
  );
}
