import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import { About } from "./About";
import { BookBar } from "./BookBar";
import { Close } from "./Close";
import { FactsBand } from "./FactsBand";
import { Faq } from "./Faq";
import { Footer } from "./Footer";
import { Gallery } from "./Gallery";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { OpenToday } from "./Hours";
import { Reviews } from "./Reviews";
import { ServiceMenu, type MenuGroup } from "./ServiceMenu";
import { SignatureServices, type Signature } from "./SignatureServices";
import { Team } from "./Team";
import { Visit } from "./Visit";
import { atelierSans, atelierSerif } from "./fonts";
import type { NavLink, SocialLink } from "./parts";
import styles from "./atelier.module.css";

/**
 * Atelier: the flagship one-page hair salon template.
 *
 * One saturated brand colour owns whole regions (the opening, the menu's
 * first shade, the close); ink and paper carry the rest, the accent colour is
 * the quiet secondary ground. The price menu is a shade chart: every
 * category has its own colour and the menu turns to it when chosen.
 *
 * Owners who haven't picked colours get Carmine red, ink and rose clay.
 */

const INK = "#1a0f10";
const PAPER = "#f6f4f3";
/** Hair shades for menu categories after the first (which is the brand colour). */
const SHADES = ["#1a0f10", "#7d3518", "#dcd8d4", "#c8955a", "#4a2c24", "#ead9d3"];

function channel(hex: string, start: number) {
  const c = parseInt(hex.slice(start, start + 2), 16) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  return 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function mix(hex: string, toward: string, amount: number) {
  const out = [1, 3, 5].map((start) => {
    const from = parseInt(hex.slice(start, start + 2), 16);
    const to = parseInt(toward.slice(start, start + 2), 16);
    return Math.round(from + (to - from) * amount)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${out.join("")}`;
}

/** `color`, nudged toward black or white until it reads on `ground` at 4.5:1. */
function readable(color: string, ground: string) {
  const toward = luminance(ground) > 0.4 ? "#000000" : "#ffffff";
  for (let step = 0; step <= 10; step += 1) {
    const candidate = mix(color, toward, step / 10);
    if (contrast(candidate, ground) >= 4.5) return candidate;
  }
  return toward;
}

/** Ink or paper, whichever reads better on `ground`. */
function textOn(ground: string) {
  return contrast(INK, ground) >= contrast(PAPER, ground) ? INK : PAPER;
}

function shade(bg: string) {
  const fg = textOn(bg);
  return { bg, fg, dark: fg === PAPER };
}

export function AtelierSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") =>
    sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, {
    primary: "#9a1628",
    accent: "#ead9d3",
  });
  const storedFooter = content.brand?.footerColor;
  const footer = typeof storedFooter === "string" && /^#[0-9a-f]{6}$/i.test(storedFooter) ? storedFooter : INK;
  const font = brandFont(business);
  const style = {
    "--at-brand": colors.primary,
    "--at-brand-deep": mix(colors.primary, "#000000", 0.18),
    "--at-on-brand": textOn(colors.primary),
    "--at-brand-text": readable(colors.primary, PAPER),
    "--at-brand-on-ink": readable(colors.primary, INK),
    "--at-clay": colors.accent,
    "--at-on-clay": textOn(colors.accent),
    "--at-ink": INK,
    "--at-paper": PAPER,
    "--at-rule": "rgba(26, 15, 16, 0.14)",
    "--at-footer": footer,
    "--at-on-footer": textOn(footer),
    "--at-heading":
      font === "modern" ? "var(--at-font-sans)" : font === "soft" ? SOFT_FONT_STACK : "var(--at-font-serif)",
    "--at-heading-stretch": font === "modern" ? "112%" : "100%",
    "--at-heading-weight": font === "modern" ? "600" : "400",
  } as React.CSSProperties;

  // ---------- Booking and contact ----------
  const book = bookingHref(business);
  const onlineBooking = business.bookingMode !== "none";
  const ctaLabel = text("hero", "ctaLabel");
  const address = formatAddress(business.address);
  const phoneHref = business.phone ? telHref(business.phone) : null;
  const whatsapp = text("contact", "whatsapp");
  const waHref = whatsapp ? whatsappHref(whatsapp, business.address.country) : null;
  const socials = (["instagram", "tiktok", "facebook"] as const)
    .map((key): SocialLink => ({ key, href: text("contact", key) }))
    .filter((item) => item.href);
  const days = hoursByDay(hours);

  // ---------- Services ----------
  const groups = groupServices(
    categories,
    services.filter((service) => service.isVisible),
  );
  const menuGroups: MenuGroup[] = groups.map((group, index) => ({
    id: group.category?.id ?? "other",
    name: group.category?.name ?? "More services",
    shade: shade(index === 0 ? colors.primary : SHADES[(index - 1) % SHADES.length]),
    rows: group.services.map((service) => ({
      id: service.id,
      name: service.name,
      description: service.description,
      duration: formatDuration(service.durationMinutes),
      price: formatServicePrice(service, business.currency),
    })),
  }));
  const showMenu = shown.has("services") && menuGroups.length > 0;

  // Signature services: services with their own photo, at most one per
  // category, up to six. Owners without service photos can use the
  // "Featured treatments" tiles instead.
  let signature: Signature[] = groups
    .map((group, index) => {
      const service = group.services.find((item) => item.imageUrl);
      if (!service) return null;
      return {
        id: service.id,
        name: service.name,
        description: service.description,
        image: service.imageUrl,
        price: formatServicePrice(service, business.currency),
        duration: formatDuration(service.durationMinutes),
        menuHref: showMenu ? `#menu-${group.category?.id ?? "other"}` : book,
        category: group.category?.name ?? "",
        swatch: menuGroups[index].shade.bg,
      };
    })
    .filter((item): item is Signature => item !== null)
    .slice(0, 6);
  if (!signature.length) {
    signature = sectionItems(content, "services", "highlights")
      .filter((item) => item.image && item.title)
      .map((item, index) => {
        const match = menuGroups.find((group) => group.name.toLowerCase() === item.title.toLowerCase());
        return {
          id: `highlight-${index}`,
          name: item.title,
          description: "",
          image: item.image,
          price: match ? `${match.rows.length} services` : "",
          duration: "",
          menuHref: match ? `#menu-${match.id}` : showMenu ? "#menu" : book,
          category: "",
          swatch: match?.shade.bg ?? colors.primary,
        };
      });
  }
  const showSignature = shown.has("services") && signature.length > 0;

  // ---------- Story, people, work ----------
  const aboutBody = text("about", "body");
  const showAbout = shown.has("about") && Boolean(aboutBody);
  const facts = shown.has("about")
    ? sectionItems(content, "about", "facts")
        .filter((item) => item.value)
        .map((item) => ({ value: item.value, label: item.label ?? "" }))
    : [];

  // Each service's name and its category's menu shade, for the team's specialities.
  const serviceSwatch = new Map(
    menuGroups.flatMap((group) => group.rows.map((row) => [row.id, { name: row.name, swatch: group.shade.bg }] as const)),
  );
  const people = staff
    .filter((person) => person.isVisible)
    .sort((a, b) => a.position - b.position)
    .map((person) => ({
      id: person.id,
      name: person.name,
      role: person.role,
      bio: person.bio,
      photo: person.photoUrl,
      specialities: person.serviceIds
        .map((id) => serviceSwatch.get(id))
        .filter((item): item is { name: string; swatch: string } => Boolean(item))
        // A shade too close to the ink ground would read as an empty box; lift it toward paper.
        .map((item) => (contrast(item.swatch, INK) < 1.6 ? { ...item, swatch: mix(item.swatch, PAPER, 0.45) } : item))
        .slice(0, 3),
    }));
  const showTeam = shown.has("team") && people.length > 0;

  const galleryImages = sectionItems(content, "gallery", "images")
    .filter((item) => item.image)
    .map((item) => ({ image: item.image, caption: item.caption ?? "" }));
  const showGallery = shown.has("gallery") && galleryImages.length > 0;

  const reviews = sectionItems(content, "reviews", "items")
    .filter((item) => item.quote)
    .map((item) => ({
      quote: item.quote,
      name: item.name ?? "",
      source: item.source ?? "",
      rating: reviewRating(item),
    }));
  const showReviews = shown.has("reviews") && reviews.length > 0;

  const faqs = sectionItems(content, "faqs", "items")
    .filter((item) => item.question && item.answer)
    .map((item) => ({ question: item.question, answer: item.answer }));
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const showVisit =
    (shown.has("visit") || shown.has("contact")) &&
    Boolean(address || hours.length || business.phone || business.email);
  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const showHero = shown.has("hero");
  const showClose = shown.has("booking");

  // ---------- Navigation ----------
  const nav: NavLink[] = [
    showMenu ? { href: "#menu", label: "Services" } : showSignature ? { href: "#signature", label: "Services" } : null,
    showAbout ? { href: "#about", label: "About" } : null,
    showGallery ? { href: "#work", label: "Our work" } : null,
    showTeam ? { href: "#team", label: "Team" } : null,
    showVisit ? { href: "#contact", label: "Contact" } : null,
  ].filter((link): link is NavLink => link !== null);
  const pricesHref = showMenu ? "#menu" : null;

  // The hero's foot: the owner's positioning line, then the street (the tagline usually names the area).
  const heroFacts = [text("hero", "tagline"), business.address.line1.trim() || address].filter(Boolean);

  return (
    <div
      id="atelier"
      className={`${atelierSerif.variable} ${atelierSans.variable} ${styles.root} min-h-screen`}
      style={style}
    >
      <a
        href="#main"
        className="sr-only z-50 bg-[var(--at-ink)] px-4 py-3 text-[var(--at-paper)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header
        name={business.name}
        logo={text("brand", "logo")}
        links={nav}
        bookHref={book}
        bookLabel={ctaLabel}
        phone={business.phone}
        phoneHref={phoneHref}
        heroId={showHero ? "top" : null}
      />

      <main id="main">
        {showHero ? (
          <Hero
            id="top"
            headline={text("hero", "headline", business.name)}
            subheadline={text("hero", "subheadline")}
            tagline={text("hero", "tagline")}
            image={text("hero", "image")}
            mobileImage={text("hero", "mobileImage")}
            bookHref={book}
            ctaLabel={ctaLabel}
            pricesHref={pricesHref}
            facts={heroFacts}
            today={shown.has("visit") && hours.length ? <OpenToday days={days} timezone={business.timezone} /> : null}
          />
        ) : null}

        <FactsBand facts={facts} demo={sample("about")} />

        {showSignature ? <SignatureServices items={signature} heading="What we're known for" /> : null}

        {showAbout ? (
          <About
            heading={text("about", "heading", "About us")}
            body={aboutBody}
            image={text("about", "image")}
            name={business.name}
          />
        ) : null}

        {showMenu ? (
          <ServiceMenu
            groups={menuGroups}
            heading={text("services", "heading", "Services & prices")}
            intro={text("services", "intro")}
            bookHref={book}
            bookLabel={ctaLabel}
          />
        ) : null}

        {showGallery ? (
          <Gallery
            heading={text("gallery", "heading", "Our work")}
            images={galleryImages}
            instagram={text("contact", "instagram")}
          />
        ) : null}

        {showTeam ? (
          <Team
            heading={text("team", "heading", "Meet the team")}
            intro={text("team", "intro")}
            people={people}
            sample={demo}
            bookHref={book}
          />
        ) : null}

        {showReviews ? (
          <Reviews heading={text("reviews", "heading", "Kind words")} reviews={reviews} demo={sample("reviews")} />
        ) : null}

        {showFaqs ? <Faq heading={text("faqs", "heading", "Good to know")} items={faqs} /> : null}

        {showVisit ? (
          <Visit
            heading={text("visit", "heading", "Visit us")}
            directions={shown.has("visit") ? text("visit", "directions") : ""}
            address={address}
            showMap={shown.has("visit") && sectionFlag(content, "visit", "showMap")}
            hours={shown.has("visit") ? days : []}
            timezone={business.timezone}
            phone={business.phone}
            phoneHref={phoneHref}
            email={business.email}
            whatsappHref={shown.has("contact") ? waHref : null}
            socials={shown.has("contact") ? socials : []}
            form={
              showForm
                ? {
                    slug: business.slug,
                    demo,
                    heading: text("contact", "heading", "Get in touch"),
                    intro: text("contact", "intro"),
                  }
                : null
            }
          />
        ) : null}

        {showClose ? (
          <Close
            heading={text("booking", "heading", "Ready for your next appointment?")}
            body={text("booking", "body")}
            bookHref={book}
            ctaLabel={text("booking", "ctaLabel")}
            onlineBooking={onlineBooking}
            name={business.name}
            phone={business.phone}
            phoneHref={phoneHref}
            whatsappHref={waHref}
          />
        ) : null}
      </main>

      <Footer
        name={business.name}
        logo={text("brand", "footerLogo") || text("brand", "logo")}
        statement={text("seo", "description") || text("hero", "subheadline")}
        links={nav}
        categories={
          showMenu
            ? menuGroups.map((group) => ({
                href: `#menu-${group.id}`,
                label: group.name,
              }))
            : []
        }
        address={address}
        phone={business.phone}
        phoneHref={phoneHref}
        email={business.email}
        hours={shown.has("visit") ? days : []}
        socials={socials}
        bookHref={book}
        bookLabel={ctaLabel}
        policies={[business.policiesText, business.termsText].filter(Boolean).join("\n\n")}
      />

      <BookBar bookHref={book} bookLabel={ctaLabel} pricesHref={pricesHref} watchIds={["top", "book", "site-footer"]} />
    </div>
  );
}
