import type { Metadata } from "next";
import Image from "next/image";
import {
  BarChart3,
  Calendar,
  CalendarCheck,
  Check,
  Clock,
  Globe,
  Headphones,
  Image as ImageIcon,
  Layers,
  ListChecks,
  Lock,
  Monitor,
  MousePointerClick,
  Pencil,
  Search,
  ShieldCheck,
  Smartphone,
  Tag,
  TrendingUp,
  Zap,
} from "lucide-react";
import { HOSTING_TIER_LABEL, HOSTING_TIER_PRICE_CENTS } from "@glamsite/shared/billing";
import { FIRST_MONTHS_AT_DOLLAR } from "@glamsite/shared/stripe";
import { BrowserFrame } from "@/components/marketing/DeviceFrames";
import { LeadForm } from "@/components/marketing/LeadForm";
import { SitePreview } from "@/components/marketing/SitePreview";
import { TemplateGallery } from "@/components/marketing/TemplateGallery";
import { ownerSignupHref } from "@/components/marketing/nav";

export const metadata: Metadata = {
  title: "Glam Site Studios: websites for salons, barbers and beauty studios",
  description:
    "A beautiful website for your hair or beauty business, live today. Add your services, prices and photos from your phone. First 3 months $1.",
};

const BUSINESSES = ["Hair salons", "Barbers", "Nail studios", "Lash & brow", "Makeup artists"];

const DETAIL_FIELDS = [
  { label: "Services", icon: ListChecks },
  { label: "Prices", icon: Tag },
  { label: "Photos", icon: ImageIcon },
  { label: "Opening hours", icon: Clock },
];

const STARTER_FEATURES = [
  { icon: Monitor, title: "Beautiful website", body: "A modern, mobile-friendly website for your business." },
  { icon: Calendar, title: "Booking system", body: "Connect your existing booking platform." },
  { icon: Globe, title: "Your own domain", body: "Use your own website address (e.g. yoursalon.com)." },
  { icon: Pencil, title: "Easy to manage", body: "Update services, prices, photos and opening hours." },
  { icon: ImageIcon, title: "Portfolio gallery", body: "Showcase your work and attract new clients." },
  { icon: ShieldCheck, title: "Hosting & security", body: "We keep your website online, secure and up to date." },
];

const STUDIO_FEATURES = [
  { icon: Search, title: "Google SEO tools", body: "Optimise your website to help clients find you on Google." },
  { icon: BarChart3, title: "Extended analytics", body: "See how people find and use your website." },
  {
    icon: Headphones,
    title: "Dedicated website manager",
    body: "A real person to support you, answer questions and guide you.",
  },
  { icon: TrendingUp, title: "Growth guidance", body: "Personal recommendations to get more from your website." },
];

const SIGNATURE_FEATURES = [
  {
    icon: Layers,
    title: "Website setup & maintenance",
    body: "We set up your website and keep it running smoothly.",
  },
  {
    icon: Pencil,
    title: "Content changes managed by our team",
    body: "Send us your updates (e.g. new services, prices, photos) and we'll make the changes for you.",
  },
  {
    icon: CalendarCheck,
    title: "Monthly website check-ins",
    body: "A regular review of your website to keep it up to date, performing well and aligned with your goals.",
  },
];

const PRICING_TRUST_ROW = [
  { icon: Zap, title: "Launch quickly", body: "Get online in days, not weeks." },
  { icon: Lock, title: "Secure & reliable", body: "Hosting, security and updates included." },
  { icon: Smartphone, title: "Looks great everywhere", body: "Designed for mobile, tablet and desktop." },
  { icon: Headphones, title: "Real support", body: "Get help when you need it." },
];

const INCLUDED = [
  ["Your price list", "Grouped by category, with durations and “from” prices."],
  ["Your team", "Photos, roles and a line about each person."],
  ["Gallery and reviews", "Show your best work and what clients say."],
  ["Hours and map", "Opening times and directions, always up to date."],
  ["Book buttons", "Linked to Fresha, Booksy, Calendly or whatever you use now."],
  ["Message form", "Enquiries land in your dashboard, not lost in DMs."],
  ["Your own address", "yourname.glamsitestudio.com, or connect your own domain."],
  ["Made for phones", "Most clients find you on Instagram, so it's built for small screens first."],
];

const FAQS = [
  {
    q: "Do I need to know anything about websites?",
    a: "No. You fill in simple forms: your services, prices, photos and hours. We handle hosting, security and keeping it online.",
  },
  {
    q: "I already use Fresha or Booksy. Can I keep it?",
    a: "Yes. Paste your booking link and every Book button on your site goes there. Our own booking, with deposits and reminders, is coming soon as an optional add-on.",
  },
  {
    q: "What happens after the first 3 months?",
    a: `Hosting is $${HOSTING_TIER_PRICE_CENTS.basic / 100} a month, or $${(HOSTING_TIER_PRICE_CENTS.basic / 100) * 10} a year. You can cancel any time, and your site goes offline at the end of the period you've paid for.`,
  },
  {
    q: "Can I use my own domain?",
    a: "Yes. Every site gets a free yourname.glamsitestudio.com address, and you can connect a domain you own. If you'd rather we set it up, that's part of the done-for-you option.",
  },
  {
    q: "Can I change my template later?",
    a: "Any time. Every template uses the same content, so switching keeps your text, photos, services and team exactly as they are.",
  },
];

export default function HomePage() {
  const signup = ownerSignupHref();

  return (
    <main>
      {/* Hero: copy on the left; the Luxe Hair template on a desktop screen, staged on a salon vanity. */}
      <section className="relative overflow-hidden bg-[#FDF5F7]">
        <Image
          src="/marketing/hero-desk.webp"
          alt=""
          aria-hidden
          fill
          priority
          sizes="100vw"
          className="hidden object-cover object-right lg:block"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-[55%] bg-gradient-to-r from-[#FDF5F7] via-[#FDF5F7]/85 to-transparent lg:block"
        />
        <div className="relative mx-auto max-w-[82rem] px-5 pt-10 md:px-8 lg:flex lg:min-h-[36rem] lg:items-center lg:py-14">
          <div className="relative z-10 lg:w-[48%]">
            <h1 className="font-didone text-[3.1rem] font-semibold leading-[0.92] tracking-[-0.045em] sm:text-7xl lg:text-[3.85rem] xl:text-[4.35rem]">
              Your salon&apos;s
              <br />
              website, live today.
            </h1>
            <p className="mt-7 max-w-[30rem] text-lg leading-relaxed text-plum/80 md:text-xl">
              Pick a design, add your services and photos, and send clients one link from your Instagram.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-10 gap-y-4">
              <a
                href={signup}
                className="rounded-full bg-berry px-11 py-4 text-base font-semibold text-white shadow-[0_12px_30px_-12px_rgba(180,35,95,0.7)] transition-colors hover:bg-berry-dark"
              >
                Get your website
              </a>
              <a
                href="#templates"
                className="border-b-2 border-berry/40 pb-0.5 text-base font-semibold text-plum transition-colors hover:border-berry"
              >
                View templates
              </a>
            </div>
            <p className="mt-12 text-sm text-plum/70">Works with the booking app you already use</p>
            <ul className="mt-3 flex flex-wrap items-center gap-x-9 gap-y-2 text-2xl font-bold tracking-[-0.03em] text-plum">
              <li>Fresha</li>
              <li>Booksy</li>
              <li>Acuity</li>
              <li className="text-base font-medium tracking-normal text-plum/60">and more</li>
            </ul>
          </div>
        </div>
        <div className="relative mx-auto max-w-[82rem] px-5 pb-16 lg:hidden">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl shadow-[0_30px_60px_-30px_rgba(43,22,49,0.45)]">
            <Image
              src="/marketing/hero-desk.webp"
              alt="The Luxe Hair template on a desktop screen, with demo content"
              fill
              sizes="100vw"
              className="object-cover object-right"
            />
          </div>
        </div>
      </section>

      <section id="templates" className="scroll-mt-20 bg-[#FBEAF0]">
        <div className="mx-auto max-w-[82rem] px-5 py-16 md:px-8 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-didone text-5xl font-medium leading-tight tracking-[-0.03em] md:text-7xl">
              Beautiful website templates
              <br />
              for beauty businesses.
            </h2>
            <a
              href="/demo/salon"
              className="rounded-full border border-plum/25 bg-porcelain px-7 py-3.5 text-sm font-semibold transition-colors hover:border-plum"
            >
              View all templates
            </a>
          </div>
          <TemplateGallery />
        </div>
      </section>

      <section aria-label="Who it's for" className="border-y border-hairline bg-white">
        <ul className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-10 gap-y-3 px-5 py-6 font-didone text-xl italic text-plum md:justify-between md:px-8">
          {BUSINESSES.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 md:px-8 md:py-28">
        <h2 className="max-w-xl font-didone text-4xl leading-tight md:text-5xl">Get your website in 3 steps</h2>
        <ol className="mt-14 grid gap-14 md:grid-cols-3 md:gap-10">
          <li>
            <p className="flex items-center gap-3 text-sm font-semibold text-berry">
              <span className="font-didone text-3xl leading-none text-plum" aria-hidden>
                01
              </span>
              Pick a template
            </p>
            <div className="relative mt-5 w-[85%]">
              <BrowserFrame>
                <SitePreview templateId="luxe" viewportWidth={1280} viewportHeight={800} />
              </BrowserFrame>
              <span
                aria-hidden
                className="absolute -right-3 -bottom-3 flex size-10 items-center justify-center rounded-full bg-white text-plum shadow-[0_10px_24px_-10px_rgba(43,22,49,0.5)]"
              >
                <MousePointerClick className="size-5" />
              </span>
            </div>
          </li>

          <li>
            <p className="flex items-center gap-3 text-sm font-semibold text-berry">
              <span className="font-didone text-3xl leading-none text-plum" aria-hidden>
                02
              </span>
              Add your details
            </p>
            <div className="mt-5 w-[85%] rounded-xl border border-plum/10 bg-white p-5 shadow-[0_18px_40px_-28px_rgba(43,22,49,0.45)]">
              <ul className="grid gap-3">
                {DETAIL_FIELDS.map(({ label, icon: Icon }) => (
                  <li key={label} className="flex items-center gap-3 text-sm font-medium text-plum">
                    <Icon className="size-4 text-berry" aria-hidden />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </li>

          <li>
            <p className="flex items-center gap-3 text-sm font-semibold text-berry">
              <span className="font-didone text-3xl leading-none text-plum" aria-hidden>
                03
              </span>
              Go live
            </p>
            <div className="mt-5 w-[85%] rounded-full border border-plum/10 bg-white py-3 pl-4 pr-1.5 shadow-[0_18px_40px_-28px_rgba(43,22,49,0.45)]">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 truncate text-sm font-medium text-plum">
                  <Lock className="size-3.5 shrink-0 text-mauve" aria-hidden />
                  yourname.glamsitestudio.com
                </span>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-berry text-white">
                  <Check className="size-4" aria-hidden />
                </span>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-mauve">
              Already use Fresha or Booksy? Your Book buttons go straight there.
            </p>
          </li>
        </ol>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[0.8fr_1.2fr] md:px-8 md:py-28">
          <div>
            <h2 className="font-didone text-4xl leading-tight md:text-5xl">Everything a client looks for</h2>
            <p className="mt-5 max-w-sm leading-relaxed text-mauve">
              Prices, photos, your team and how to book. The things clients ask about in your DMs, answered before they
              ask.
            </p>
          </div>
          <ul className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {INCLUDED.map(([title, body]) => (
              <li key={title} className="flex gap-3">
                <Check className="mt-1 size-5 shrink-0 text-berry" aria-hidden />
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-mauve">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="pricing" className="scroll-mt-24 bg-petal">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <div className="text-center">
            <span className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-berry">
              Pricing
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl font-didone text-4xl leading-tight md:text-5xl">
              A website that works for your business.
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-relaxed text-mauve">
              Choose the level of support that fits your goals — from a beautiful, self-managed website to a
              fully managed service where we take care of everything for you.
            </p>
            <p className="mx-auto mt-6 inline-flex max-w-xl items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-berry">
              Start for free — every template costs $0 to build and preview.
            </p>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3 lg:items-start">
            <div className="rounded-3xl border border-plum/10 bg-white p-8 md:p-10">
              <h3 className="font-didone text-3xl leading-none">{HOSTING_TIER_LABEL.basic}</h3>
              <p className="mt-2 text-sm text-mauve">Get online with a professional website.</p>
              <p className="mt-6 inline-flex rounded-full bg-petal px-3 py-1 text-xs font-semibold uppercase tracking-wide text-berry">
                Free to build
              </p>
              <p className="mt-4 font-didone text-6xl leading-none">
                $1<span className="ml-2 align-middle font-sans text-base text-mauve">/month to start</span>
              </p>
              <p className="mt-2 text-sm text-mauve">
                For your first {FIRST_MONTHS_AT_DOLLAR} months, then ${HOSTING_TIER_PRICE_CENTS.basic / 100}
                /month.
              </p>
              <ul className="mt-6 grid gap-4 border-t border-plum/10 pt-6">
                {STARTER_FEATURES.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="flex gap-3">
                    <Icon className="mt-0.5 size-5 shrink-0 text-berry" aria-hidden />
                    <div>
                      <p className="font-semibold text-plum">{title}</p>
                      <p className="text-sm text-mauve">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <a
                href={signup}
                className="mt-8 block rounded-full border border-plum/20 py-3.5 text-center font-semibold text-plum transition-colors hover:border-plum"
              >
                Get started
              </a>
            </div>

            <div className="relative rounded-3xl border-2 border-berry bg-white p-8 md:p-10 lg:-mt-6">
              <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-berry px-4 py-1.5 text-xs font-semibold text-white">
                Most popular
              </span>
              <h3 className="font-didone text-3xl leading-none">{HOSTING_TIER_LABEL.popular}</h3>
              <p className="mt-2 text-sm text-mauve">Grow your online presence with expert support.</p>
              <p className="mt-6 font-didone text-6xl leading-none">
                ${HOSTING_TIER_PRICE_CENTS.popular / 100}
                <span className="ml-2 align-middle font-sans text-base text-mauve">/month</span>
              </p>
              <p className="mt-6 border-t border-plum/10 pt-6 text-sm font-semibold text-plum">
                Everything in {HOSTING_TIER_LABEL.basic}, plus:
              </p>
              <ul className="mt-4 grid gap-4">
                {STUDIO_FEATURES.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="flex gap-3">
                    <Icon className="mt-0.5 size-5 shrink-0 text-berry" aria-hidden />
                    <div>
                      <p className="font-semibold text-plum">{title}</p>
                      <p className="text-sm text-mauve">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <a
                href={signup}
                className="mt-8 block rounded-full bg-berry py-3.5 text-center font-semibold text-white transition-colors hover:bg-berry-dark"
              >
                Choose {HOSTING_TIER_LABEL.popular}
              </a>
            </div>

            <div className="rounded-3xl bg-plum p-8 text-white md:p-10">
              <h3 className="font-didone text-3xl leading-none">{HOSTING_TIER_LABEL.premium}</h3>
              <p className="mt-2 text-sm text-white/70">A fully managed website, so you can focus on your clients.</p>
              <p className="mt-6 font-didone text-6xl leading-none">
                ${HOSTING_TIER_PRICE_CENTS.premium / 100}
                <span className="ml-2 align-middle font-sans text-base text-white/70">/month</span>
              </p>
              <p className="mt-6 border-t border-white/15 pt-6 text-sm font-semibold">
                Everything in {HOSTING_TIER_LABEL.popular}, plus:
              </p>
              <ul className="mt-4 grid gap-4 text-white/90">
                {SIGNATURE_FEATURES.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="flex gap-3">
                    <Icon className="mt-0.5 size-5 shrink-0 text-petal-deep" aria-hidden />
                    <div>
                      <p className="font-semibold text-white">{title}</p>
                      <p className="text-sm text-white/70">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <a
                href="#done-for-you"
                className="mt-8 block rounded-full bg-white py-3.5 text-center font-semibold text-plum transition-colors hover:bg-white/90"
              >
                Choose {HOSTING_TIER_LABEL.premium}
              </a>
            </div>
          </div>

          <ul className="mt-16 grid gap-10 border-t border-plum/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {PRICING_TRUST_ROW.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-3">
                <Icon className="mt-0.5 size-5 shrink-0 text-berry" aria-hidden />
                <div>
                  <p className="font-semibold text-plum">{title}</p>
                  <p className="text-sm text-mauve">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="done-for-you" className="mx-auto grid max-w-6xl scroll-mt-24 gap-12 px-5 py-20 md:grid-cols-[0.9fr_1.1fr] md:px-8 md:py-28">
        <div>
          <h2 className="font-didone text-4xl leading-tight md:text-5xl">Want the {HOSTING_TIER_LABEL.premium} plan?</h2>
          <p className="mt-5 max-w-sm leading-relaxed text-mauve">
            Pick a time that works for you and we&apos;ll call you then to get started, then build your site with
            your photos, prices and team.
          </p>
        </div>
        <LeadForm />
      </section>

      <section id="faq" className="scroll-mt-24 bg-white">
        <div className="mx-auto max-w-3xl px-5 py-20 md:px-8 md:py-28">
          <h2 className="font-didone text-4xl leading-tight md:text-5xl">Questions</h2>
          <div className="mt-10 divide-y divide-hairline border-y border-hairline">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold">
                  {item.q}
                  <span className="text-2xl font-normal text-berry transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl leading-relaxed text-mauve">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-gradient-to-br from-plum via-plum to-berry-dark text-white">
        <div className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-32">
          <h2 className="max-w-xl font-didone text-5xl leading-[1.05] md:text-6xl">
            Turn your Instagram followers into bookings.
          </h2>
          <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4">
            <a
              href={signup}
              className="rounded-full bg-berry px-8 py-4 text-base font-semibold text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.5)] transition-colors hover:bg-berry-dark"
            >
              Get your website
            </a>
            <a href="#templates" className="border-b-2 border-white/40 pb-0.5 text-base font-semibold text-white transition-colors hover:border-white">
              View templates
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
