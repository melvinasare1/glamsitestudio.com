import type { Metadata } from "next";
import localFont from "next/font/local";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

// Self-hosted (see src/fonts/README.md): next/font/google fails Vercel builds
// with "Cannot read properties of null (reading '1')" when Google Fonts sends
// font addresses without a file extension.
const display = localFont({
  src: "../fonts/space-grotesk-latin-500-700.woff2",
  variable: "--font-display-src",
  weight: "500 700",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const body = localFont({
  src: "../fonts/inter-latin-400-600.woff2",
  variable: "--font-body-src",
  weight: "400 600",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const mono = localFont({
  src: "../fonts/jetbrains-mono-latin-400-500.woff2",
  variable: "--font-mono-src",
  weight: "400 500",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "monospace"],
});

export const metadata: Metadata = {
  title: "Glam Site Studios dashboard",
  description: "Edit your salon website, services, team and opening hours.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cn(display.variable, body.variable, mono.variable, "font-sans")}
    >
      <body className="font-body">
        <TooltipProvider>{children}</TooltipProvider>
        <Analytics />
      </body>
    </html>
  );
}
