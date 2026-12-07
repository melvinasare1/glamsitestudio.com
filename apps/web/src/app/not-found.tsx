import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import { ArrowUpRight, ArrowRight } from "lucide-react";

const editorial = localFont({
  src: "../fonts/instrument-serif-latin-400.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-404-editorial",
});

const sans = localFont({
  src: "../fonts/manrope-latin-400-800.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-404-sans",
});

export const metadata: Metadata = {
  title: "Page not found | Glam Site Studios",
  description: "The page you're looking for could not be found.",
};

export default function NotFound() {
  return (
    <main
      className={`${editorial.variable} ${sans.variable} min-h-screen overflow-hidden bg-[#F2ECE4] text-[#302016]`}
      style={{ fontFamily: "var(--font-404-sans), sans-serif" }}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-6 sm:px-10 lg:px-[5.5vw]">
        <header className="relative z-10 flex min-h-[82px] items-center justify-between border-b border-[#302016]/15 py-5">
          <Link
            href="/"
            aria-label="Glam Site Studios home"
            className="font-[var(--font-404-editorial)] text-[22px] tracking-[0.13em] sm:text-[26px]"
          >
            GLAM SITE STUDIOS
          </Link>

          <nav className="hidden items-center gap-9 text-[10px] font-semibold uppercase tracking-[0.2em] md:flex">
            <Link className="transition-opacity hover:opacity-55" href="/#templates">Templates</Link>
            <Link className="transition-opacity hover:opacity-55" href="/#platform">Features</Link>
            <Link className="transition-opacity hover:opacity-55" href="/#pricing">Pricing</Link>
            <Link
              href="/#templates"
              className="border border-[#302016] px-6 py-3 transition-colors hover:bg-[#302016] hover:text-[#F2ECE4]"
            >
              Get started
            </Link>
          </nav>

          <Link
            href="/#templates"
            className="border border-[#302016] px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.16em] md:hidden"
          >
            Get started
          </Link>
        </header>

        <section className="grid flex-1 items-center gap-8 py-10 md:grid-cols-[0.92fr_1.08fr] md:gap-4 md:py-12">
          <div className="relative z-10 order-2 max-w-[690px] pb-8 md:order-1 md:pb-0">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#806A58] sm:mb-8">
              A little detour
            </p>
            <p
              aria-hidden="true"
              className="font-[var(--font-404-editorial)] text-[clamp(112px,19vw,260px)] leading-[0.68] tracking-[-0.075em] text-[#4A2B1C]"
            >
              404
            </p>
            <h1 className="mt-8 max-w-[650px] font-[var(--font-404-editorial)] text-[clamp(48px,6.2vw,88px)] leading-[0.91] tracking-[-0.045em] sm:mt-10">
              This page isn&apos;t
              <br />
              here <span className="italic">anymore.</span>
            </h1>
            <p className="mt-6 max-w-[390px] text-[11px] font-medium uppercase leading-[1.9] tracking-[0.19em] text-[#806A58] sm:mt-8 sm:text-[12px]">
              It may have moved, been removed,
              <br className="hidden sm:block" /> or never existed.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:mt-11 sm:flex-row sm:items-center sm:gap-4">
              <Link
                href="/"
                className="group inline-flex min-h-[58px] items-center justify-center gap-7 bg-[#302016] px-7 text-[10px] font-semibold uppercase tracking-[0.19em] text-[#F8F3ED] transition-colors hover:bg-[#563A2B]"
              >
                Back to homepage
                <ArrowRight size={16} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/#templates"
                className="inline-flex min-h-[58px] items-center justify-center gap-3 border border-[#302016]/60 px-7 text-[10px] font-semibold uppercase tracking-[0.19em] transition-colors hover:bg-[#302016] hover:text-[#F8F3ED]"
              >
                Explore templates
                <ArrowUpRight size={14} strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          <div className="relative order-1 min-h-[390px] overflow-hidden md:order-2 md:min-h-[min(760px,78vh)]">
            <div className="absolute inset-0 bg-[#D8C8B8]" />
            <Image
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1400&q=88"
              alt="Editorial beauty portrait"
              fill
              priority
              unoptimized
              sizes="(max-width: 768px) 100vw, 55vw"
              className="object-cover object-[center_28%] mix-blend-multiply"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3D281C]/20 via-transparent to-[#F2ECE4]/10" />
            <p className="absolute bottom-5 right-5 text-[9px] font-semibold uppercase tracking-[0.24em] text-white/90 md:bottom-7 md:right-7">
              Beauty, in every detail
            </p>
          </div>
        </section>

        <footer className="flex min-h-[58px] items-center justify-between gap-4 border-t border-[#302016]/15 py-4 text-[9px] font-medium uppercase tracking-[0.2em] text-[#806A58]">
          <span>Designed for the beauty business</span>
          <span className="hidden sm:inline">Glam Site Studios · Est. for what&apos;s next</span>
          <Link href="/#templates" className="transition-colors hover:text-[#302016]">
            Find your way <span aria-hidden="true">↗</span>
          </Link>
        </footer>
      </div>
    </main>
  );
}
