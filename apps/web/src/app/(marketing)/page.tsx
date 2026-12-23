import type { Metadata } from "next";
import Image, { getImageProps } from "next/image";
import { ArrowRight, CalendarCheck, Check, Lock, Mail, Repeat2, TicketPercent } from "lucide-react";
import {
  DONE_FOR_YOU_OFFER_ENDS_LABEL,
  DONE_FOR_YOU_PRICE_CENTS,
  doneForYouOfferActive,
  doneForYouPriceCents,
  EMAIL_QUOTA_BY_TIER,
  HOSTING_TIER_LABEL,
  HOSTING_TIER_PRICE_CENTS,
  hostingPriceCents,
} from "@glamsite/shared/billing";
import { formatDayShort, showcaseDates } from "@glamsite/shared/booking";
import { demoSiteData } from "@glamsite/shared/demo";
import { sectionItems } from "@glamsite/shared/site-content";
import { Accent, eyebrow, primaryButton, secondaryButton, sectionHeading } from "@/components/marketing/brand";
import { BookingShowcase } from "@/components/marketing/BookingShowcase";
import { BrowserFrame } from "@/components/marketing/DeviceFrames";
import { LeadForm } from "@/components/marketing/LeadForm";
import { OwnerReviews } from "@/components/marketing/OwnerReviews";
import { PlatformMap } from "@/components/marketing/PlatformMap";
import { Pricing } from "@/components/marketing/Pricing";
import { SitePreview } from "@/components/marketing/SitePreview";
import { TemplateGallery } from "@/components/marketing/TemplateGallery";
import { FEATURED_TEMPLATES, ownerSignupHref } from "@/components/marketing/nav";

export const metadata: Metadata = {
  title: "Glam Site Studios: websites and online booking for hair and beauty businesses",
  description:
    "A designer website, online booking and one dashboard for salons, barbers, nail, lash and brow studios. Your first month for $1 on any plan.",
};

const price = (tier: keyof typeof HOSTING_TIER_PRICE_CENTS) => `$${HOSTING_TIER_PRICE_CENTS[tier] / 100}`;
const yearPrice = (tier: keyof typeof HOSTING_TIER_PRICE_CENTS) => `$${hostingPriceCents(tier, "year") / 100}`;
const fmt = (n: number) => n.toLocaleString("en-US");

const doneForYouNow = `$${doneForYouPriceCents() / 100}`;
const doneForYouFull = `$${DONE_FOR_YOU_PRICE_CENTS / 100}`;
const doneForYouOnOffer = doneForYouOfferActive();

/** Shown under every "Get started" button: true of the signup flow (email only; card asked for at launch in Stripe Checkout). */
const SIGNUP_REASSURANCE = "No card to sign up. Build for free, pay $1 when you launch. Cancel anytime.";

const TRADES = ["Hair salons", "Barbers", "Nails", "Lashes & brows", "Makeup artists", "Wigs & extensions", "Beauty salons"];

// The Atelier demo salon, used for the booking and email examples.
const carmine = demoSiteData("atelier");
const carmineClients = sectionItems(carmine.business.content, "reviews", "items").map((item) => String(item.name ?? ""));

const HELP_WITH = [
  "Getting your website set up and launched",
  "Importing your price list",
  "Connecting your own domain",
  "Setting up booking, deposits and your Stripe account",
  "Making the most of the platform as you grow",
];

const FAQS: { q: string; a: string }[] = [
  {
    q: "What is Glam Site Studios?",
    a: "A website platform made for hair and beauty businesses. You choose a designer template, add your services, prices, photos and team, and publish. Online booking is built in on every plan, and you run your website, appointments and clients from one dashboard.",
  },
  {
    q: "What do I get for $1?",
    a: "Your first month of hosting on whichever plan you choose: Starter, Studio or Signature. Building your site is free; you pay the $1 when you launch it. Online booking is included.",
  },
  {
    q: "What happens after my first month?",
    a: `Your plan continues at its normal monthly price: ${HOSTING_TIER_LABEL.basic} ${price("basic")}, ${HOSTING_TIER_LABEL.popular} ${price("popular")} or ${HOSTING_TIER_LABEL.premium} ${price("premium")} a month. You can cancel any time from your dashboard, and your site stays live until the end of the period you've paid for.`,
  },
  {
    q: "What's the difference between the plans?",
    a: `Every plan gets the same templates, website features and a dedicated account manager. Plans differ in how many booking emails you can send each month (${fmt(EMAIL_QUOTA_BY_TIER.basic)}, ${fmt(EMAIL_QUOTA_BY_TIER.popular)} or ${fmt(EMAIL_QUOTA_BY_TIER.premium)}), whether you can choose which emails go out, and how much our team does for you: ${HOSTING_TIER_LABEL.popular} adds growth guidance, and ${HOSTING_TIER_LABEL.premium} adds setup, maintenance, changes made for you and monthly check-ins.`,
  },
  {
    q: "Can I pay yearly?",
    a: `Yes. Pay for 10 months and get 12: ${HOSTING_TIER_LABEL.basic} ${yearPrice("basic")}, ${HOSTING_TIER_LABEL.popular} ${yearPrice("popular")} or ${HOSTING_TIER_LABEL.premium} ${yearPrice("premium")} a year. Yearly plans start with the same $1 first month, and the yearly price is charged a month after you launch. You can switch between monthly and yearly from your Billing page.`,
  },
  {
    q: "Can I change my plan?",
    a: "Yes. Pick a different plan on your Billing page, before or after you launch. After launch the change is prorated on your next invoice.",
  },
  {
    q: "Do I get my own website?",
    a: "Yes. Your site is yours from day one, at yourname.glamsitestudio.com, with your name, colors, photos, services and prices. Switching template later keeps all your content.",
  },
  {
    q: "Can my clients book appointments online?",
    a: "Yes. Glam Site booking is included in every plan, with no add-on to buy. Clients choose a service, a person or anyone available, and a real free time on your website. You can take a deposit or full payment through your own Stripe account, and manage every appointment from your dashboard. A 1% platform fee applies to booking payments taken online.",
  },
  {
    q: "Can I use my own domain?",
    a: "Yes. Every site gets a free yourname.glamsitestudio.com address, and your account manager will connect a domain you own, such as yoursalon.com.",
  },
  {
    q: "Do I need any technical knowledge?",
    a: "No. You fill in simple forms for your services, prices, photos and hours, from your phone or computer. We look after hosting, security and keeping your site online.",
  },
  {
    q: "Can someone build my website for me?",
    a: `Yes. Send us a message from the form at the bottom of this page and we'll reply within 5 minutes. We'll build your site with your photos, prices and team for a one-off ${doneForYouNow}${doneForYouOnOffer ? ` (usually ${doneForYouFull}, until ${DONE_FOR_YOU_OFFER_ENDS_LABEL})` : ""}, plus your plan.`,
  },
  {
    q: "Will someone help me get started?",
    a: "Yes. Every customer has a dedicated account manager you can message from your dashboard, from setting up your site to connecting your domain and getting booking running.",
  },

];

/** 1x1 transparent GIF: what the hero <img> shows below xl, so phones never download the desk photo. */
const BLANK_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * The full-bleed desk photo behind the hero copy, on xl screens only. A plain
 * hidden next/image is still downloaded (and preloaded) on phones, so the
 * photo sits in a <picture> source that only matches wide screens.
 */
function WideScreenHero() {
  const { props } = getImageProps({
    src: "/marketing/hero-desk.webp",
    alt: "",
    width: 2400,
    height: 1350,
    sizes: "100vw",
    priority: true,
  });
  return (
    <picture>
      <source media="(min-width: 1280px)" srcSet={props.srcSet} sizes="100vw" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={BLANK_PIXEL}
        alt=""
        aria-hidden
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 hidden h-full w-full object-cover object-right xl:block"
      />
    </picture>
  );
}

/**
 * Rebuilt every few hours so the booking walkthrough's dates (showcaseDates:
 * a Saturday at least two days out) never fall in the past.
 */
export const revalidate = 21600;

export default function HomePage() {
  const signup = ownerSignupHref();
  const dates = showcaseDates(new Date().toISOString().slice(0, 10));
  const sampleService = carmine.services.find((service) => service.id === "at-bl1");
  const sampleStylist = carmine.staff.find((person) => person.role.toLowerCase().includes("balayage"));

  return (
    <main>
      {/* Hero: copy on the left; the Luxe template on a desktop screen, staged on a salon vanity. */}
      <section className="relative overflow-hidden bg-ivory">
        <WideScreenHero />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-[58%] bg-gradient-to-r from-ivory via-ivory/90 to-transparent xl:block"
        />
        <div className="relative mx-auto max-w-[82rem] px-5 pt-12 md:px-8 xl:flex xl:min-h-[min(52rem,calc(100svh-6.5rem))] xl:items-center xl:py-16">
          <div className="relative z-10 max-w-3xl xl:w-[44%] 2xl:w-[48%]">
            <p className={`${eyebrow} enter`}>For hair and beauty businesses</p>
            <h1
              className="enter mt-5 text-[3rem] font-extrabold leading-[0.92] tracking-[-0.055em] sm:text-7xl xl:text-[3.9rem] 2xl:text-[4.6rem]"
              style={{ "--enter-delay": "80ms" } as React.CSSProperties}
            >
              Your website, bookings and business.
              <span className="mt-2 block font-editorial text-[1.08em] font-normal italic leading-[0.95] tracking-[-0.03em] text-lacquer">
                Beautifully connected.
              </span>
            </h1>
            <p
              className="enter mt-7 max-w-[29rem] text-lg leading-relaxed text-espresso/80 md:text-xl"
              style={{ "--enter-delay": "160ms" } as React.CSSProperties}
            >
              A designer website for your salon, online booking built in, and one dashboard to run it all. Your first
              month is $1 on any plan.
            </p>
            <div className="enter mt-9 flex flex-wrap items-center gap-3" style={{ "--enter-delay": "240ms" } as React.CSSProperties}>
              <a href={signup} className={`${primaryButton} w-full px-9 py-4 text-base sm:w-auto`}>
                Get started for $1
              </a>
              <a href={`/demo/${FEATURED_TEMPLATES[0].templateId}`} className={`${secondaryButton} w-full px-7 py-4 text-base sm:w-auto`}>
                See a live salon site
              </a>
            </div>
            <p className="enter mt-4 text-sm text-espresso/70" style={{ "--enter-delay": "280ms" } as React.CSSProperties}>
              {SIGNUP_REASSURANCE}
            </p>
            <ul
              className="enter mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-espresso/75"
              style={{ "--enter-delay": "320ms" } as React.CSSProperties}
            >
              {["Website", "Online booking", "One dashboard"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="size-4 text-lacquer" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* The booking proof, pinned to the monitor on wide screens. */}
        {sampleService ? (
          <div
            aria-hidden
            className="enter absolute bottom-[9%] left-[57%] z-10 hidden w-[17rem] rounded-[0.5rem] bg-white/95 p-4 shadow-[0_30px_60px_-30px_rgba(28,19,22,0.6)] ring-1 ring-espresso/5 backdrop-blur xl:block"
            style={{ "--enter-delay": "650ms" } as React.CSSProperties}
          >
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-lacquer text-ivory">
                <CalendarCheck className="size-3.5" />
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-lacquer">New booking</p>
            </div>
            <p className="mt-3 text-[15px] font-extrabold tracking-[-0.02em]">{sampleService.name}</p>
            <p className="mt-0.5 text-sm text-smoke">
              Sat, 10:00am{sampleStylist ? ` · with ${sampleStylist.name.split(" ")[0]}` : ""}
            </p>
            <p className="mt-3 inline-flex rounded-full bg-clay px-2.5 py-1 text-xs font-semibold">Deposit paid</p>
          </div>
        ) : null}

        <div className="relative mx-auto max-w-[82rem] px-5 pb-14 pt-10 md:px-8 xl:hidden">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[0.5rem] shadow-[0_30px_60px_-30px_rgba(28,19,22,0.45)]">
            <Image
              src="/marketing/hero-desk.webp"
              alt="A salon website built on Glam Site Studios, on a desktop screen"
              fill
              sizes="100vw"
              className="object-cover object-right"
            />
          </div>
        </div>
      </section>

      {/* Who it's for, set large. */}
      <section aria-label="Who it's for" className="border-y border-espresso/10 bg-ivory">
        <div className="mx-auto max-w-[82rem] px-5 py-7 md:px-8">
          <p className="flex flex-wrap items-baseline justify-center gap-x-5 gap-y-1 text-center font-editorial text-2xl italic text-espresso/80 md:text-[1.9rem]">
            {TRADES.map((trade, index) => (
              <span key={trade} className="flex items-baseline gap-5">
                {trade}
                {index < TRADES.length - 1 ? (
                  <span aria-hidden className="text-champagne">
                    ✦
                  </span>
                ) : null}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* Real owner reviews; renders nothing until enough are approved. */}
      <OwnerReviews />

      <section id="templates" className="scroll-mt-20 bg-ivory">
        <div className="mx-auto max-w-[82rem] px-5 py-20 md:px-8 lg:py-28">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div>
              <p className={eyebrow}>Templates</p>
              <h2 className={`${sectionHeading} mt-4`}>
                Websites that look like your salon <Accent>feels.</Accent>
              </h2>
            </div>
            <p className="max-w-md text-lg leading-relaxed text-smoke lg:justify-self-end">
              Each design is made for hair and beauty, built for phones first, and filled with your own services,
              prices and photos. Open one and click around: these are live.
            </p>
          </div>
          <TemplateGallery />
        </div>
      </section>

      <section id="platform" className="scroll-mt-20 bg-clay">
        <div className="mx-auto max-w-[82rem] px-5 py-20 md:px-8 lg:py-28">
          <div className="max-w-3xl">
            <p className={eyebrow}>One platform</p>
            <h2 className={`${sectionHeading} mt-4`}>
              Everything your beauty business needs. <Accent>Finally, in one place.</Accent>
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-espresso/75">
              No more stitching together a website builder, a booking app, a spreadsheet of clients and an inbox full
              of DMs. One login, one dashboard, all of it connected.
            </p>
          </div>
          <PlatformMap />
        </div>
      </section>

      <section id="booking" className="scroll-mt-20 bg-night text-ivory">
        <div className="mx-auto max-w-[82rem] px-5 pt-20 md:px-8 lg:pt-28">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">Glam Site booking</p>
            <h2 className={`${sectionHeading} mt-4`}>
              Turn more visitors into <Accent>bookings.</Accent>
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory/75">
              Give your clients an easy way to discover your services and book, right on your own website, while you
              manage everything from one simple dashboard.
            </p>
          </div>
        </div>
        <div className="mx-auto max-w-[82rem] px-5 pb-20 md:px-8 lg:pb-16">
          <BookingShowcase dates={dates} />
          <div className="mt-16 flex flex-col gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between lg:mt-4">
            <p className="max-w-xl text-sm leading-relaxed text-ivory/65">
              Glam Site booking is included in every plan, with no add-on to buy and nothing extra each month.
            </p>
            <div className="shrink-0 sm:text-right">
              <a href={signup} className={`${primaryButton} px-7 py-3.5 text-[15px]`}>
                Get started for $1
              </a>
              <p className="mt-3 text-xs text-ivory/60">{SIGNUP_REASSURANCE}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="growth" className="bg-ivory">
        <div className="mx-auto grid max-w-[82rem] gap-14 px-5 py-20 md:px-8 lg:grid-cols-2 lg:items-center lg:gap-20 lg:py-28 [&>*]:min-w-0">
          <div>
            <p className={eyebrow}>Emails and marketing</p>
            <h2 className={`${sectionHeading} mt-4`}>
              Keep clients <Accent>coming back.</Accent>
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-smoke">
              The follow-up you never have time for, handled. Clients hear from you at the right moment, and every
              happy client becomes a way to find the next one.
            </p>
            <ul className="mt-10 grid gap-7">
              {[
                {
                  icon: Mail,
                  title: "Booking emails, sent for you",
                  body: `Confirmations, cancellations and owner alerts go out automatically: ${fmt(EMAIL_QUOTA_BY_TIER.basic)} a month on ${HOSTING_TIER_LABEL.basic}, ${fmt(EMAIL_QUOTA_BY_TIER.popular)} on ${HOSTING_TIER_LABEL.popular} and ${fmt(EMAIL_QUOTA_BY_TIER.premium)} on ${HOSTING_TIER_LABEL.premium}.`,
                },
                {
                  icon: Repeat2,
                  title: "Referrals that reward",
                  body: "Every client gets their own link. When a friend completes their first appointment, your client is emailed a discount code.",
                },
                {
                  icon: TicketPercent,
                  title: "Discount codes",
                  body: "Percent or amount off, with an optional expiry and use limit, entered by clients when they pay online.",
                },
              ].map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-lacquer-soft text-lacquer">
                    <Icon className="size-[1.1rem]" aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-lg font-extrabold tracking-[-0.03em]">{title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-smoke">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-smoke">Referrals and discount codes are part of Glam Site booking, included in every plan.</p>
          </div>

          <div aria-hidden className="relative mx-auto w-full max-w-lg">
            <EmailCard
              from={carmine.business.name}
              subject={sampleService ? `Booked: ${sampleService.name}, ${formatDayShort(dates.booked, "en-US")}, 10:00am` : "You're booked in"}
              heading="You're booked in"
              body={`Hi ${carmineClients[1]?.split(" ")[0] || "there"}, your appointment with ${carmine.business.name} is confirmed.`}
              action="View or cancel booking"
            />
            <div className="relative -mt-3 ml-auto w-[88%] translate-x-0 sm:-mt-4 lg:translate-x-6">
              <EmailCard
                from={carmine.business.name}
                subject={`You earned $10 off at ${carmine.business.name}`}
                heading="You earned a reward"
                body={`Hi ${carmineClients[0]?.split(" ")[0] || "there"}, your friend just had their first appointment with ${carmine.business.name} thanks to you. Here's $10 off your next visit.`}
                code="THANKYOU-7KQ2"
                action="Book your next visit"
                accent
              />
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 border-t border-espresso/10 bg-ivory">
        <div className="mx-auto max-w-[82rem] px-5 py-20 md:px-8 lg:py-28">
          <div className="max-w-3xl">
            <p className={eyebrow}>How it works</p>
            <h2 className={`${sectionHeading} mt-4`}>
              Up and running in <Accent>three steps.</Accent>
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-smoke">
              Build your site for free. You only pay when you launch, and your first month is $1.
            </p>
          </div>
          <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8 [&>li]:min-w-0">
            <li>
              <StepLabel n="01" title="Choose your plan and design" />
              <div className="mt-6" aria-hidden>
                <BrowserFrame>
                  <SitePreview templateId="lido" viewportWidth={1280} viewportHeight={820} sizes="(min-width: 1312px) 400px, (min-width: 768px) 30vw, 90vw" />
                </BrowserFrame>
              </div>
            </li>
            <li>
              <StepLabel n="02" title="Add your business details" />
              <div aria-hidden className="mt-6 rounded-[0.6rem] border border-espresso/10 bg-white p-5 shadow-[0_24px_50px_-34px_rgba(28,19,22,0.5)]">
                <ul className="grid gap-3.5 text-sm font-medium">
                  {["Services and prices", "Photos of your work", "Your team", "Opening hours", "Your booking rules and deposits"].map(
                    (label, index) => (
                      <li key={label} className="flex items-center gap-3">
                        <span
                          className={`flex size-5 items-center justify-center rounded-full ${
                            index < 3 ? "bg-espresso text-ivory" : "border border-espresso/25"
                          }`}
                        >
                          {index < 3 ? <Check className="size-3" strokeWidth={3} /> : null}
                        </span>
                        {label}
                      </li>
                    )
                  )}
                </ul>
              </div>
            </li>
            <li>
              <StepLabel n="03" title="Launch and welcome clients" />
              <div aria-hidden className="mt-6 grid gap-3 [&>*]:min-w-0">
                <div className="flex items-center gap-2 rounded-full border border-espresso/10 bg-white px-4 py-3 shadow-[0_24px_50px_-34px_rgba(28,19,22,0.5)]">
                  <Lock className="size-3.5 shrink-0 text-smoke" />
                  <span className="truncate text-sm font-semibold">yourname.glamsitestudio.com</span>
                </div>
                <div className={`${primaryButton} pointer-events-none justify-self-start px-6 py-3 text-sm`}>
                  Launch: first month $1
                </div>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section id="account-manager" className="bg-clay">
        <div className="mx-auto grid max-w-[82rem] gap-12 px-5 py-20 md:px-8 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-20 lg:py-28">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[0.35rem] lg:order-2">
            <Image
              src="https://images.unsplash.com/photo-1761839256791-6a93f89fb8b0?auto=format&fit=crop&w=1200&q=75"
              alt="A stylist and a client laughing together during an appointment"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
            <div aria-hidden className="absolute inset-x-4 bottom-4 grid gap-2 sm:inset-x-6 sm:bottom-6">
              <p className="max-w-[80%] justify-self-end rounded-2xl rounded-br-sm bg-white px-4 py-3 text-sm shadow-lg">
                Could you connect my domain? It&apos;s the one on my Instagram.
              </p>
              <p className="max-w-[85%] rounded-2xl rounded-bl-sm bg-espresso px-4 py-3 text-sm text-ivory shadow-lg">
                Of course. Send it over and I&apos;ll set it up for you.
                <span className="mt-1 block text-xs text-ivory/60">Your account manager</span>
              </p>
            </div>
          </div>
          <div>
            <p className={eyebrow}>On every plan</p>
            <h2 className={`${sectionHeading} mt-4`}>
              You&apos;re never figuring it out <Accent>alone.</Accent>
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-espresso/75">
              From getting your website set up to making the most of the platform, your dedicated account manager is
              here to help. Message them straight from your dashboard.
            </p>
            <ul className="mt-9 grid gap-3.5 border-t border-espresso/15 pt-7">
              {HELP_WITH.map((item) => (
                <li key={item} className="flex gap-3 text-[15px]">
                  <Check className="mt-0.5 size-4 shrink-0 text-lacquer" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="pricing" className="scroll-mt-20 bg-ivory">
        <div className="mx-auto max-w-[82rem] px-5 py-20 md:px-8 lg:py-28">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div>
              <p className={eyebrow}>Pricing</p>
              <h2 className={`${sectionHeading} mt-4`}>
                Choose your plan. Start for <Accent>$1.</Accent>
              </h2>
            </div>
            <p className="max-w-md text-lg leading-relaxed text-smoke lg:justify-self-end">
              Every plan starts with your first month for $1. Then pay monthly, or yearly with 2 months free. Grow into
              a bigger plan whenever you&apos;re ready.
            </p>
          </div>
          <Pricing />
        </div>
      </section>

      <section id="done-for-you" className="scroll-mt-20 border-t border-espresso/10 bg-white">
        <div className="mx-auto grid max-w-[82rem] gap-12 px-5 py-20 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:py-28">
          <div>
            <p className={eyebrow}>Talk to us</p>
            <h2 className={`${sectionHeading} mt-4`}>
              Ask us anything, or let us <Accent>build it for you</Accent>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-smoke">
              Got a question, or want us to build your site with your photos, prices and team? Send us a message
              and we&apos;ll reply within 5 minutes.
            </p>
            <div className="mt-8 rounded-[0.35rem] border border-espresso/10 bg-ivory p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.09em] text-smoke">We build it for you</p>
              <p className="mt-2 flex items-baseline gap-3">
                <span className="text-4xl font-extrabold">{doneForYouNow}</span>
                {doneForYouOnOffer ? (
                  <span className="text-xl font-semibold text-smoke line-through">{doneForYouFull}</span>
                ) : null}
                <span className="text-base text-smoke">one-off, plus your plan</span>
              </p>
              {doneForYouOnOffer ? (
                <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-clay px-4 py-2 text-sm font-semibold">
                  <Check className="size-4 text-lacquer" aria-hidden />
                  Limited offer: {doneForYouNow} until {DONE_FOR_YOU_OFFER_ENDS_LABEL}
                </p>
              ) : null}
            </div>
          </div>
          <LeadForm />
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 bg-ivory">
        <div className="mx-auto grid max-w-[82rem] gap-10 px-5 py-20 md:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-28">
          <div>
            <p className={eyebrow}>FAQs</p>
            <h2 className={`${sectionHeading} mt-4`}>
              Questions, <Accent>answered.</Accent>
            </h2>
            <p className="mt-6 max-w-sm text-lg leading-relaxed text-smoke">
              Something else on your mind? Email{" "}
              <a href="mailto:hello@glamsitestudio.com" className="font-semibold text-espresso underline underline-offset-4">
                hello@glamsitestudio.com
              </a>
              .
            </p>
          </div>
          <div className="divide-y divide-espresso/10 border-y border-espresso/10">
            {FAQS.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-bold tracking-[-0.02em] [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span
                    aria-hidden
                    className="flex size-8 shrink-0 items-center justify-center rounded-full border border-espresso/15 text-xl font-normal text-lacquer transition-transform duration-200 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-smoke">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-lacquer text-ivory">
        <div className="mx-auto grid max-w-[82rem] gap-10 px-5 py-20 md:px-8 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:py-28">
          <h2 className="text-[2.8rem] font-extrabold leading-[0.95] tracking-[-0.05em] sm:text-6xl lg:text-7xl">
            One platform for your beauty business.{" "}
            <span className="font-editorial font-normal italic tracking-[-0.03em] text-champagne-soft">Start for $1.</span>
          </h2>
          <div className="lg:justify-self-end">
            <p className="max-w-sm text-lg leading-relaxed text-ivory/80">
              Choose your plan, build your site for free and launch for $1 for your first month.
            </p>
            <a
              href={signup}
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-ivory px-8 py-4 text-base font-semibold text-lacquer transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-white active:translate-y-0 active:scale-[0.98]"
            >
              Get started for $1 <ArrowRight className="size-4" aria-hidden />
            </a>
            <p className="mt-4 max-w-sm text-sm text-ivory/70">{SIGNUP_REASSURANCE}</p>
          </div>
        </div>
      </section>
    </main>
  );
}

function StepLabel({ n, title }: { n: string; title: string }) {
  return (
    <div className="flex items-baseline gap-3 border-t border-espresso/15 pt-5">
      <span className="font-editorial text-3xl italic leading-none text-lacquer">{n}</span>
      <h3 className="text-xl font-extrabold tracking-[-0.03em]">{title}</h3>
    </div>
  );
}

function EmailCard({
  from,
  subject,
  heading,
  body,
  action,
  code,
  accent,
}: {
  from: string;
  subject: string;
  heading: string;
  body: string;
  action?: string;
  code?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`overflow-hidden rounded-[0.6rem] border bg-white shadow-[0_30px_60px_-36px_rgba(28,19,22,0.55)] ${
        accent ? "border-lacquer/25" : "border-espresso/10"
      }`}
    >
      <div className="border-b border-espresso/10 px-5 py-3.5">
        <p className="text-xs text-smoke">{from}</p>
        <p className="mt-0.5 truncate text-sm font-bold">{subject}</p>
      </div>
      <div className="px-5 py-5">
        <p className="font-editorial text-2xl leading-tight">{heading}</p>
        <p className="mt-2 text-sm leading-relaxed text-smoke">{body}</p>
        {action ? (
          <p className="mt-4 inline-flex rounded-md bg-espresso px-3.5 py-2 text-xs font-semibold text-ivory">{action}</p>
        ) : null}
        {code ? (
          <p className="mt-4 inline-flex rounded-md border border-dashed border-lacquer/50 bg-lacquer-soft px-3.5 py-2 font-mono text-sm font-semibold tracking-wider text-lacquer">
            {code}
          </p>
        ) : null}
      </div>
    </div>
  );
}
