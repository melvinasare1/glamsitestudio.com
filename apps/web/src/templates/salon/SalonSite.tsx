/* eslint-disable @next/next/no-img-element -- the logo's aspect ratio is unknown, so it stays a plain <img> */
import { ArrowRight, Mail, MapPin, MessageCircle, Phone, Plus, Star } from "lucide-react";
import Image from "next/image";
import { HeroPhoto } from "../HeroPhoto";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { visibleSections } from "@glamsite/shared/templates";
import type { SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { ContactForm } from "../ContactForm";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont, inkOn, mapEmbedUrl, opensInNewTab } from "../shared";
import { salonHeading, salonSans, salonSerif } from "./fonts";
import { HeroReveal } from "./HeroReveal";
import { MobileMenu } from "./MobileMenu";
import { PriceList, type PriceGroup } from "./PriceList";
import { Rail } from "./Rail";
import { ShopSection } from "./ShopSection";
import { SmoothScroll } from "./SmoothScroll";
import { logoSources } from "../logo";
import { capPhoneDensity } from "../media";

/**
 * Salon (template 2, hair/nails/lash-brow/makeup), multipage size. Modern,
 * bright and confident: warm ivory ground, near-black ink, a single
 * terracotta accent — no gradients, no serif, nothing borrowed from Luxe
 * (dark espresso/gold editorial) or Heavenly Massage (warm spa neutrals).
 *
 * Ink doubles as the page's second deep tone: services and reviews sit on
 * dark ink bands so the page has real light/dark rhythm instead of one long
 * cream scroll, and no two sections share the same layout shape (asymmetric
 * about, a staggered team grid, a tiled gallery, a split FAQ).
 *
 * The owner's main colour drives the accent and the dark bands; their accent
 * colour tints the cream ground. Owners who haven't picked colours get the
 * Salon palette.
 */

const SALON = {
  ink: "#17140f",
  cream: "#faf6ef",
  card: "#ffffff",
  terracotta: "#c1502e",
  muted: "#6b6459",
};

const container = "mx-auto w-full max-w-[1200px] px-5 md:px-8";
const sectionPad = "py-20 md:py-[112px]";
const h2 = "font-[family-name:var(--sl-heading)] text-[2rem] font-semibold leading-[1.15] tracking-[-0.01em] md:text-[2.5rem]";
const h3 = "font-[family-name:var(--sl-heading)] text-xl font-semibold leading-7";

/**
 * A thin rule and a label — used sparingly (About, Services, Contact only;
 * other sections get a background numeral or no marker at all, so the page
 * doesn't repeat one "kicker" molecule in front of every heading). Label
 * colour is tone-based (ink/cream), never the owner's raw accent colour,
 * since that accent has to work as this label's text on both the cream and
 * ink backgrounds — a bar an arbitrary picked colour can't be relied on to
 * clear on both. The accent only tints the rule, a non-text mark.
 */
function Eyebrow({ children, onDark = false }: { children: React.ReactNode; onDark?: boolean }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className={`h-px w-8 ${onDark ? "bg-[var(--sl-accent)]/70" : "bg-[var(--sl-accent)]/60"}`} />
      <span
        className={`text-xs font-semibold uppercase tracking-[0.2em] ${
          onDark ? "text-white/70" : "text-[var(--sl-muted)]"
        }`}
      >
        {children}
      </span>
    </div>
  );
}

/**
 * A large, faint background numeral — the page's one recurring signature
 * mark (echoing the no-photo hero's oversized initial), used only on Team
 * and Gallery so it reads as a deliberate motif rather than another copy of
 * the eyebrow label repeated on every section.
 */
function SectionNumber({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute -right-4 -top-10 select-none font-[family-name:var(--sl-heading)] text-[10rem] font-bold leading-none text-[var(--sl-accent-soft)] md:-top-14 md:text-[14rem]"
    >
      {children}
    </span>
  );
}

function BookButton({ href, label, className = "" }: { href: string; label: string; className?: string }) {
  const external = opensInNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <a
      href={href}
      {...external}
      className={`inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--sl-accent)] px-7 text-base font-medium leading-5 text-[var(--sl-accent-ink)] transition will-change-transform hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 active:brightness-95 ${className}`}
    >
      {label}
      <ArrowRight className="size-4" aria-hidden />
    </a>
  );
}

function OutlineButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="group mt-8 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-[var(--sl-ink)]"
    >
      <span className="border-b-2 border-[var(--sl-ink)] pb-0.5 transition group-hover:border-[var(--sl-accent)] group-hover:text-[var(--sl-accent-ink)]">
        {children}
      </span>
      <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
    </a>
  );
}

function Wordmark({ name, logo }: { name: string; logo: string }) {
  if (logo) return <img {...logoSources(logo, 320)} alt={name} className="h-9 w-auto" />;
  return <span className="font-[family-name:var(--sl-heading)] text-xl font-bold tracking-[-0.01em]">{name}</span>;
}

function Stars({ rating }: { rating: number }) {
  return (
    <p className="flex gap-0.5 text-[var(--sl-accent)]" role="img" aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: rating }, (_, index) => (
        <Star key={index} className="size-4 fill-current" aria-hidden />
      ))}
    </p>
  );
}

const SOCIAL_PATHS: Record<string, string> = {
  instagram:
    "M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4Zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8Zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z",
  tiktok:
    "M16.6 2h-3.3v13.2a2.8 2.8 0 1 1-2.8-2.8c.3 0 .6 0 .8.1V9.1a6.2 6.2 0 1 0 5.3 6.1V8.6a8 8 0 0 0 4.6 1.5V6.8a4.7 4.7 0 0 1-4.6-4.8Z",
  facebook:
    "M13.5 21.9v-7.4H16l.4-3h-2.9V9.6c0-.8.2-1.4 1.4-1.4h1.6V5.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.2H8v3h2.4v7.4a10 10 0 1 1 3.1 0Z",
};

function Socials({ links, className = "" }: { links: { key: string; href: string }[]; className?: string }) {
  if (!links.length) return null;
  return (
    <ul className={`flex gap-2 ${className}`}>
      {links.map((link) => (
        <li key={link.key}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.key.charAt(0).toUpperCase() + link.key.slice(1)}
            className="flex size-11 items-center justify-center rounded-full border border-[color-mix(in_srgb,currentColor_20%,transparent)] transition hover:-translate-y-0.5 hover:bg-[color-mix(in_srgb,currentColor_8%,transparent)]"
          >
            <svg viewBox="0 0 24 24" className="size-[18px] fill-current" aria-hidden>
              <path fillRule="evenodd" d={SOCIAL_PATHS[link.key]} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Varied frame heights so the gallery reads as tiled, not a uniform grid. */
const GALLERY_SPAN = ["aspect-[4/5]", "aspect-square", "aspect-[4/5]", "aspect-[3/4]"];

/**
 * The hero band. With a photo: full-bleed image, dark scrim, white text. No
 * photo yet (a brand-new owner's most common state): a bright, deliberately
 * designed alternative instead of an empty dark box — the cream ground with
 * an oversized initial as the one type-led moment.
 */
function HeroSection({
  hasPhoto,
  heroImage,
  heroMobileImage,
  initial,
  children,
}: {
  hasPhoto: boolean;
  heroImage: string;
  heroMobileImage: string;
  initial: string;
  children: React.ReactNode;
}) {
  if (!hasPhoto) {
    return (
      <section className="relative isolate overflow-hidden bg-[var(--sl-cream)] text-[var(--sl-ink)]">
        <p
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-24 select-none font-[family-name:var(--sl-heading)] text-[32rem] font-bold leading-none text-[var(--sl-accent-soft)] md:-right-16 md:-top-40"
        >
          {initial}
        </p>
        <HeroReveal className={`${container} relative flex flex-col justify-center py-24 md:min-h-[560px]`}>
          {children}
        </HeroReveal>
      </section>
    );
  }
  return (
    <section className="relative isolate overflow-hidden bg-[var(--sl-ink)] text-white">
      <HeroPhoto image={heroImage} mobileImage={heroMobileImage} priority className="-z-10 object-cover object-center" />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(10,8,6,0.9)_0%,rgba(10,8,6,0.45)_50%,rgba(10,8,6,0.1)_75%)]"
      />
      <HeroReveal className={`${container} flex min-h-[560px] flex-col justify-end pb-14 pt-40 md:min-h-[620px] md:justify-center md:py-28`}>
        {children}
      </HeroReveal>
    </section>
  );
}

export function SalonSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  const { business, categories, services, staff, hours, products } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const book = bookingHref(business);
  const ctaLabel = sectionText(content, "hero", "ctaLabel");
  const address = formatAddress(business.address);
  const heroImage = sectionText(content, "hero", "image");
  const heroMobileImage = sectionText(content, "hero", "mobileImage");

  const colors = brandColors(business, { primary: SALON.ink, accent: SALON.terracotta });
  const font = brandFont(business);
  const style = {
    "--sl-ink": SALON.ink,
    "--sl-cream": SALON.cream,
    "--sl-card": SALON.card,
    "--sl-muted": SALON.muted,
    "--sl-line": "rgba(23, 20, 15, 0.12)",
    "--sl-dark": colors.primary,
    "--sl-dark-ink": inkOn(colors.primary, SALON.ink, "#ffffff"),
    "--sl-accent": colors.accent,
    "--sl-accent-ink": inkOn(colors.accent, SALON.ink, "#ffffff"),
    "--sl-accent-soft": `color-mix(in srgb, ${colors.accent} 16%, white)`,
    "--sl-heading": font === "elegant" ? "var(--sl-font-serif)" : font === "soft" ? SOFT_FONT_STACK : "var(--sl-font-heading)",
    "--sl-body": "var(--sl-font-sans)",
    // The shared contact form reads these.
    "--brand": colors.primary,
    "--accent": colors.accent,
  } as React.CSSProperties;

  const aboutBody = sectionText(content, "about", "body");
  const aboutImage = sectionText(content, "about", "image");
  const showAbout = shown.has("about") && Boolean(aboutBody || aboutImage);

  const priceGroups: PriceGroup[] = groupServices(categories, services)
    .filter((group) => group.services.length)
    .map((group) => ({
      id: group.category?.id ?? "other",
      name: group.category?.name ?? "Other",
      rows: group.services.map((service) => ({
        id: service.id,
        name: service.name,
        description: service.description,
        duration: formatDuration(service.durationMinutes),
        price: formatServicePrice(service, business.currency),
      })),
    }));
  const showPrices = shown.has("services") && priceGroups.length > 0;
  const showShop = shown.has("shop") && products.length > 0;
  const showTeam = shown.has("team") && staff.length > 0;
  const galleryImages = sectionItems(content, "gallery", "images").filter((item) => item.image);
  const showGallery = shown.has("gallery") && galleryImages.length > 0;
  const reviews = sectionItems(content, "reviews", "items").filter((item) => item.quote);
  const showReviews = shown.has("reviews") && reviews.length > 0;
  const faqs = sectionItems(content, "faqs", "items").filter((item) => item.question);
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const showContact = shown.has("contact");
  const showVisit = shown.has("visit") && (hours.length > 0 || Boolean(address));
  const phoneHref = business.phone ? telHref(business.phone) : null;
  const whatsapp = sectionText(content, "contact", "whatsapp");
  const waHref = whatsapp ? whatsappHref(whatsapp, business.address.country) : null;
  const socials = (["instagram", "tiktok", "facebook"] as const)
    .map((key) => ({ key, href: sectionText(content, "contact", key) }))
    .filter((item) => item.href);

  const avgRating = reviews.length
    ? Math.round(
        reviews.reduce((sum, item) => sum + (reviewRating(item) ?? 5), 0) / reviews.length,
      )
    : 0;

  const nav = [
    showAbout && { href: "#about", label: "About" },
    showPrices && { href: "#prices", label: "Prices" },
    showShop && { href: "#shop", label: "Shop" },
    showTeam && { href: "#team", label: "Team" },
    showGallery && { href: "#gallery", label: "Gallery" },
    (showContact || showVisit) && { href: "#contact", label: "Contact" },
  ].filter((link): link is { href: string; label: string } => Boolean(link));

  return (
    <div
      style={style}
      className={`${salonHeading.variable} ${salonSerif.variable} ${salonSans.variable} min-h-screen bg-[var(--sl-cream)] font-[family-name:var(--sl-body)] text-base leading-[26px] text-[var(--sl-ink)]`}
    >
      <SmoothScroll />
      <header className="sticky top-0 z-40 border-b border-[var(--sl-line)] bg-[var(--sl-cream)]/90 backdrop-blur">
        <div className={`${container} relative flex h-20 items-center justify-between gap-6`}>
          <a href="#top" aria-label={`${business.name} home`}>
            <Wordmark name={business.name} logo={sectionText(content, "brand", "logo")} />
          </a>
          <nav aria-label="Main" className="hidden items-center gap-9 text-sm font-medium md:flex">
            {nav.map((link) => (
              <a key={link.href} href={link.href} className="group relative py-1">
                {link.label}
                <span className="absolute inset-x-0 -bottom-0.5 h-[2px] origin-left scale-x-0 bg-[var(--sl-accent)] transition-transform duration-200 group-hover:scale-x-100" />
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <BookButton href={book} label={ctaLabel} className="!min-h-10 !px-5 text-sm max-md:hidden" />
            <MobileMenu links={nav} />
          </div>
        </div>
      </header>

      <main id="top">
        {shown.has("hero") ? (
          <HeroSection
            hasPhoto={Boolean(heroImage || heroMobileImage)}
            heroImage={heroImage}
            heroMobileImage={heroMobileImage}
            initial={business.name.trim().charAt(0).toUpperCase()}
          >
            <div className="max-w-[36rem]">
              {sectionText(content, "hero", "tagline") ? (
                <p data-enter className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--sl-accent-ink)]">
                  {sectionText(content, "hero", "tagline")}
                </p>
              ) : null}
              <h1
                data-enter
                className="font-[family-name:var(--sl-heading)] text-[2.75rem] font-semibold leading-[1.05] tracking-[-0.02em] md:text-[4rem]"
              >
                {sectionText(content, "hero", "headline", business.name)}
              </h1>
              {sectionText(content, "hero", "subheadline") ? (
                <p data-enter className="mt-5 max-w-md text-base leading-[26px] opacity-85 md:text-lg">
                  {sectionText(content, "hero", "subheadline")}
                </p>
              ) : null}
              <div data-enter className="mt-8 flex flex-wrap items-center gap-5">
                <BookButton href={book} label={ctaLabel} />
                {showReviews && avgRating ? (
                  <div className="flex items-center gap-2 text-sm opacity-90">
                    <Stars rating={avgRating} />
                    <span>{reviews.length} client reviews</span>
                  </div>
                ) : null}
              </div>
            </div>
          </HeroSection>
        ) : null}

        {showAbout ? (
          <section id="about" className={`${sectionPad} scroll-mt-20 overflow-hidden`}>
            <div
              className={`${container} grid items-center gap-10 ${
                aboutImage ? "md:grid-cols-[1fr_1fr] md:gap-20 lg:gap-28" : ""
              }`}
            >
              {aboutImage ? (
                <div className="relative mx-auto max-w-md md:mx-0 md:max-w-none">
                  <div aria-hidden className="absolute -bottom-5 -right-5 h-full w-full rounded-2xl bg-[var(--sl-accent)]" />
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl">
                    <Image
                      src={aboutImage}
                      alt=""
                      fill
                      sizes={capPhoneDensity("(min-width: 768px) 45vw, 100vw")}
                      className="object-cover transition duration-500 hover:scale-[1.03]"
                    />
                  </div>
                </div>
              ) : null}
              <div className={aboutImage ? "max-w-xl" : "max-w-2xl"}>
                <Eyebrow>About us</Eyebrow>
                <h2 className={h2}>{sectionText(content, "about", "heading", "About us")}</h2>
                {aboutBody ? <p className="mt-6 whitespace-pre-line text-[var(--sl-muted)]">{aboutBody}</p> : null}
                {showPrices ? <OutlineButton href="#prices">View our services</OutlineButton> : null}
              </div>
            </div>
          </section>
        ) : null}

        {showPrices ? (
          <section id="prices" className={`${sectionPad} scroll-mt-20 bg-[var(--sl-ink)] text-[#faf6ef]`}>
            <div className={container}>
              <Eyebrow onDark>Services</Eyebrow>
              <h2 className={h2}>{sectionText(content, "services", "heading", "Services & prices")}</h2>
              {sectionText(content, "services", "intro") ? (
                <p className="mt-4 max-w-xl text-white/70">{sectionText(content, "services", "intro")}</p>
              ) : null}
              <PriceList groups={priceGroups} />
            </div>
          </section>
        ) : null}

        {showShop ? (
          <ShopSection
            heading={sectionText(content, "shop", "heading", "Shop")}
            intro={sectionText(content, "shop", "intro")}
            products={products}
            currency={business.currency}
            businessSlug={business.slug}
            demo={demo}
          />
        ) : null}

        {showTeam ? (
          <section id="team" className={`${sectionPad} relative scroll-mt-20 overflow-hidden`}>
            <SectionNumber>02</SectionNumber>
            <div className={`${container} relative`}>
              <h2 className={h2}>{sectionText(content, "team", "heading", "Meet the team")}</h2>
              {sectionText(content, "team", "intro") ? (
                <p className="mt-4 max-w-xl text-[var(--sl-muted)]">{sectionText(content, "team", "intro")}</p>
              ) : null}
              <ul className="mt-14 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
                {staff.map((person, index) => (
                  <li key={person.id} className={index % 2 === 1 ? "sm:mt-14" : ""}>
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl">
                      {person.photoUrl ? (
                        <>
                          <Image
                            src={person.photoUrl}
                            alt={person.name}
                            fill
                            sizes={capPhoneDensity("(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw")}
                            className="object-cover transition duration-500 hover:scale-[1.03]"
                          />
                          <div
                            aria-hidden
                            className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,8,6,0.85)_0%,rgba(10,8,6,0)_55%)]"
                          />
                          <div className="absolute inset-x-0 bottom-0 p-5">
                            <h3 className="font-[family-name:var(--sl-heading)] text-xl font-semibold text-white">
                              {person.name}
                            </h3>
                            {person.role ? (
                              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
                                {person.role}
                              </p>
                            ) : null}
                          </div>
                        </>
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[var(--sl-accent-soft)] p-6 text-center">
                          <span className="font-[family-name:var(--sl-heading)] text-6xl font-semibold text-[var(--sl-accent-ink)]">
                            {person.name.charAt(0)}
                          </span>
                          <div>
                            <h3 className={h3}>{person.name}</h3>
                            {person.role ? (
                              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--sl-muted)]">
                                {person.role}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      )}
                    </div>
                    {person.bio ? (
                      <p className="mt-4 text-sm leading-[22px] text-[var(--sl-muted)]">{person.bio}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {showGallery ? (
          <section id="gallery" className={`${sectionPad} relative scroll-mt-20 overflow-hidden bg-[var(--sl-card)]`}>
            <SectionNumber>03</SectionNumber>
            <div className={`${container} relative`}>
              <h2 className={h2}>{sectionText(content, "gallery", "heading", "Our work")}</h2>
              <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
                {galleryImages.map((item, index) => (
                  <li key={`${item.image}-${index}`} className={index === 0 ? "col-span-2 row-span-2" : ""}>
                    <div
                      className={`group relative w-full overflow-hidden rounded-xl ${
                        index === 0 ? "aspect-square md:aspect-[4/5]" : GALLERY_SPAN[index % GALLERY_SPAN.length]
                      }`}
                    >
                      <Image
                        src={item.image}
                        alt={item.caption || ""}
                        fill
                        sizes={capPhoneDensity("(min-width: 768px) 25vw, 50vw")}
                        className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    {item.caption ? <p className="mt-2 text-sm text-[var(--sl-muted)]">{item.caption}</p> : null}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {showReviews ? (
          <section className={`${sectionPad} bg-[var(--sl-ink)] text-[#faf6ef]`}>
            <div className={container}>
              <h2 className={`${h2} max-w-xl`}>{sectionText(content, "reviews", "heading", "What clients say")}</h2>
              <div className="mt-10">
                <Rail label="Client reviews">
                  {reviews.map((item, index) => {
                    const rating = reviewRating(item);
                    return (
                      <li
                        key={index}
                        className="flex w-[82%] shrink-0 snap-start flex-col rounded-2xl bg-[var(--sl-card)] p-7 text-[var(--sl-ink)] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.4)] transition hover:-translate-y-0.5 sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
                      >
                        {rating ? <Stars rating={rating} /> : null}
                        <blockquote className="mt-4 flex-1 leading-relaxed">&ldquo;{item.quote}&rdquo;</blockquote>
                        {item.name || item.source ? (
                          <p className="mt-6 text-sm">
                            {item.name ? <span className="font-semibold">{item.name}</span> : null}
                            {item.source ? <span className="block text-[var(--sl-muted)]">{item.source}</span> : null}
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </Rail>
              </div>
            </div>
          </section>
        ) : null}

        {showFaqs ? (
          <section className={`${sectionPad} bg-[var(--sl-card)]`}>
            <div className={`${container} grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16`}>
              <div>
                <h2 className={h2}>{sectionText(content, "faqs", "heading", "Good to know")}</h2>
              </div>
              <div className="border-t border-[var(--sl-line)]">
                {faqs.map((item, index) => (
                  <details key={index} className="group border-b border-[var(--sl-line)]">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-5 font-medium [&::-webkit-details-marker]:hidden">
                      {item.question}
                      <Plus className="size-5 shrink-0 text-[var(--sl-muted)] transition group-open:rotate-45" aria-hidden />
                    </summary>
                    <p className="-mt-1 max-w-2xl whitespace-pre-line pb-6 text-[var(--sl-muted)]">{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {showContact || showVisit ? (
          <section id="contact" className={`${sectionPad} scroll-mt-20`}>
            <div className={container}>
              <Eyebrow>Contact &amp; visit</Eyebrow>
              <h2 className={h2}>{sectionText(content, "contact", "heading", "Get in touch")}</h2>
              {showContact && sectionText(content, "contact", "intro") ? (
                <p className="mt-4 max-w-xl text-[var(--sl-muted)]">{sectionText(content, "contact", "intro")}</p>
              ) : null}
              <div className="mt-12 grid gap-10 md:grid-cols-[1fr_1fr_1.2fr]">
                {showContact ? (
                  <div>
                    <h3 className={h3}>Contact</h3>
                    <ul className="mt-5 grid gap-1">
                      {phoneHref ? (
                        <li>
                          <a href={phoneHref} className="flex min-h-11 items-center gap-3 hover:underline">
                            <Phone className="size-[18px] text-[var(--sl-muted)]" aria-hidden />
                            {business.phone}
                          </a>
                        </li>
                      ) : null}
                      {business.email ? (
                        <li>
                          <a href={`mailto:${business.email}`} className="flex min-h-11 items-center gap-3 break-all hover:underline">
                            <Mail className="size-[18px] shrink-0 text-[var(--sl-muted)]" aria-hidden />
                            {business.email}
                          </a>
                        </li>
                      ) : null}
                      {waHref ? (
                        <li>
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-11 items-center gap-3 hover:underline"
                          >
                            <MessageCircle className="size-[18px] text-[var(--sl-muted)]" aria-hidden />
                            WhatsApp us
                          </a>
                        </li>
                      ) : null}
                    </ul>
                    <Socials links={socials} className="mt-5" />
                  </div>
                ) : null}
                {showVisit ? (
                  <div>
                    <h3 className={h3}>{sectionText(content, "visit", "heading", "Visit us")}</h3>
                    {address ? (
                      <p className="mt-5 flex gap-3">
                        <MapPin className="mt-1 size-[18px] shrink-0 text-[var(--sl-muted)]" aria-hidden />
                        {address}
                      </p>
                    ) : null}
                    {sectionText(content, "visit", "directions") ? (
                      <p className="mt-3 text-sm text-[var(--sl-muted)]">{sectionText(content, "visit", "directions")}</p>
                    ) : null}
                    {hours.length ? (
                      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-sm">
                        {hoursByDay(hours).map((day) => (
                          <div key={day.weekday} className="contents">
                            <dt className="text-[var(--sl-muted)]">{day.label}</dt>
                            <dd className={day.text === "Closed" ? "text-[var(--sl-muted)]" : "font-medium"}>{day.text}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                  </div>
                ) : null}
                {showVisit && address && sectionFlag(content, "visit", "showMap") ? (
                  <iframe
                    title={`Map of ${business.name}`}
                    src={mapEmbedUrl(address)}
                    className="h-64 w-full rounded-2xl border border-[var(--sl-line)] bg-[var(--sl-card)] md:h-full md:min-h-[220px]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : null}
              </div>
              {showContact && sectionFlag(content, "contact", "showForm") ? (
                <div className="mt-14 max-w-2xl rounded-2xl border border-[var(--sl-line)] bg-[var(--sl-card)] p-6 md:p-8">
                  <h3 className={`${h3} mb-6`}>Send us a message</h3>
                  <ContactForm slug={business.slug} demo={demo} />
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {shown.has("booking") ? (
          <section className="bg-[var(--sl-accent)] text-[var(--sl-accent-ink)]">
            <div className={`${container} flex flex-col items-start gap-6 py-16 text-center md:items-center md:py-20`}>
              <h2 className={`${h2} max-w-xl`}>{sectionText(content, "booking", "heading", "Ready for your next appointment?")}</h2>
              {sectionText(content, "booking", "body") ? (
                <p className="max-w-lg opacity-90">{sectionText(content, "booking", "body")}</p>
              ) : null}
              <a
                href={book}
                {...(opensInNewTab(book) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--sl-ink)] px-8 text-base font-medium text-white transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
              >
                {sectionText(content, "booking", "ctaLabel")}
                <ArrowRight className="size-4" aria-hidden />
              </a>
            </div>
          </section>
        ) : null}
      </main>

      <footer className="border-t border-[var(--sl-line)] bg-[var(--sl-cream)]">
        <div className={`${container} grid gap-8 py-12 md:grid-cols-[auto_1fr_auto] md:items-center`}>
          <Wordmark
            name={business.name}
            logo={sectionText(content, "brand", "footerLogo") || sectionText(content, "brand", "logo")}
          />
          {nav.length ? (
            <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-2 text-sm md:justify-center">
              {nav.map((link) => (
                <a key={link.href} href={link.href} className="text-[var(--sl-muted)] hover:text-[var(--sl-ink)]">
                  {link.label}
                </a>
              ))}
            </nav>
          ) : (
            <span />
          )}
          <Socials links={socials} />
        </div>
        <div className={`${container} flex flex-col gap-2 border-t border-[var(--sl-line)] py-6 text-xs text-[var(--sl-muted)] md:flex-row md:justify-between`}>
          <p>
            © {new Date().getFullYear()} {business.name}
            {address ? ` · ${address}` : ""}
          </p>
          <p>
            Website by{" "}
            <a href="https://glamsitestudio.com" className="underline underline-offset-4">
              Glam Site Studios
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
