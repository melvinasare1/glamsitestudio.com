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
      className={`${editorial.variable} ${sans.variable} min-h-screen overflow-hidden bg-[#F2E8DE] text-[#321F16]`}
      style={{ fontFamily: "var(--font-404-sans), sans-serif" }}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-[1800px] flex-col px-6 sm:px-10 lg:px-[5.5vw]">
        <header className="relative z-10 flex min-h-[88px] items-center justify-between border-b border-[#321F16]/15 py-5">
          <Link
            href="/"
            aria-label="Glam Site Studios home"
            className="inline-flex items-baseline gap-[0.2em] whitespace-nowrap text-[25px] font-extrabold leading-none tracking-[-0.065em] sm:text-[30px]"
          >
            <span>Glam Site</span>
            <span
              className="font-normal italic tracking-[-0.045em]"
              style={{ fontFamily: "var(--font-404-editorial), Georgia, serif" }}
            >
              Studios
            </span>
          </Link>

          <nav className="hidden items-center gap-9 text-[10px] font-semibold uppercase tracking-[0.2em] md:flex">
            <Link className="transition-opacity hover:opacity-55" href="/#templates">Templates</Link>
            <Link className="transition-opacity hover:opacity-55" href="/#platform">Features</Link>
            <Link className="transition-opacity hover:opacity-55" href="/#pricing">Pricing</Link>
            <Link
              href="/#templates"
              className="border border-[#321F16] px-6 py-3 transition-colors hover:bg-[#321F16] hover:text-[#F8F1E9]"
            >
              Get started
            </Link>
          </nav>

          <Link
            href="/#templates"
            className="border border-[#321F16] px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.16em] md:hidden"
          >
            Get started
          </Link>
        </header>

        <section className="grid flex-1 items-center gap-8 py-10 md:grid-cols-[0.95fr_1.05fr] md:gap-8 md:py-8">
          <div className="relative z-10 order-2 max-w-[660px] pb-8 md:order-1 md:pb-0">
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.34em] text-[#806B5D] sm:mb-6">
              A little detour
            </p>
            <p
              aria-hidden="true"
              className="text-[clamp(150px,22vw,330px)] leading-[0.72] tracking-[-0.085em] text-[#482B1E]"
              style={{ fontFamily: "var(--font-404-editorial), Georgia, serif" }}
            >
              404
            </p>
            <h1
              className="mt-5 max-w-[660px] text-[clamp(48px,6.2vw,92px)] leading-[0.91] tracking-[-0.045em] sm:mt-7"
              style={{ fontFamily: "var(--font-404-editorial), Georgia, serif" }}
            >
              This page isn&apos;t
              <br />
              here <span className="italic">anymore.</span>
            </h1>
            <p className="mt-6 max-w-[390px] text-[11px] font-medium uppercase leading-[1.9] tracking-[0.23em] text-[#806B5D] sm:mt-8 sm:text-[12px]">
              It may have moved, been removed,
              <br className="hidden sm:block" /> or never existed.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center sm:gap-4">
              <Link
                href="/"
                className="group inline-flex min-h-[62px] items-center justify-center gap-7 bg-[#321F16] px-8 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F8F1E9] transition-colors hover:bg-[#563A2B]"
              >
                Back to homepage
                <ArrowRight size={17} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/#templates"
                className="inline-flex min-h-[62px] items-center justify-center gap-3 border border-[#321F16]/70 px-8 text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors hover:bg-[#321F16] hover:text-[#F8F1E9]"
              >
                Explore templates
                <ArrowUpRight size={14} strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          <div className="relative order-1 min-h-[420px] overflow-hidden md:order-2 md:min-h-[min(820px,calc(100vh-120px))]">
            <Image
              src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1600&q=90"
              alt="Warm editorial beauty portrait"
              fill
              priority
              unoptimized
              sizes="(max-width: 768px) 100vw, 55vw"
              className="object-cover object-[center_28%]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3D281C]/15 via-transparent to-[#F2E8DE]/5" />
          </div>
        </section>
      </div>
    </main>
  );
}
