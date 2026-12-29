import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { Service, SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import { Artists, type Artist } from "./Artists";
import { Close } from "./Close";
import { Faq } from "./Faq";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { OpenToday } from "./Hours";
import { RoomSheet, type Room } from "./RoomSheet";
import { Show } from "./Show";
import { Visit } from "./Visit";
import { VisitorsBook } from "./VisitorsBook";
import { WallText } from "./WallText";
import { Works, type Work } from "./Works";
import { exhibitMono, exhibitSans } from "./fonts";
import type { NavLink, SocialLink } from "./parts";
import styles from "./exhibit.module.css";

/**
 * Exhibit: a one-page hair salon site hung like a contemporary gallery show.
 *
 * Gallery-white wall, black vinyl type, a concrete floor grey (the owner's
 * accent colour) and one show colour (the owner's main colour, electric
 * ultramarine by default) that owns whole regions: every Book block, the
 * visitors' book, the closing wall. Services hang as works with wall labels;
 * the price list is a room sheet.
 */

const INK = "#121212";
const WALL = "#f0f0ee";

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

/** Ink or wall white, whichever reads better on `ground`. */
function textOn(ground: string) {
  return contrast(INK, ground) >= contrast(WALL, ground) ? INK : WALL;
}

const HEX = /^#[0-9a-f]{6}$/i;

export function ExhibitSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") =>
    sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, { primary: "#2b30e8", accent: "#d9dad5" });
  const storedFooter = content.brand?.footerColor;
  const footer = typeof storedFooter === "string" && HEX.test(storedFooter) ? storedFooter : INK;
  const font = brandFont(business);
  const style = {
    "--ex-wall": WALL,
    "--ex-ink": INK,
    "--ex-rule": "rgba(18, 18, 18, 0.16)",
    "--ex-show": colors.primary,
    "--ex-show-deep": mix(colors.primary, "#000000", 0.2),
    "--ex-on-show": textOn(colors.primary),
    "--ex-show-text": readable(colors.primary, WALL),
    "--ex-floor": colors.accent,
    "--ex-on-floor": textOn(colors.accent),
    "--ex-footer": footer,
    "--ex-on-footer": textOn(footer),
    // The grotesk vinyl is the template's identity, so no font choice swaps
    // it for a serif: "modern" sets it heavy, "elegant" (the platform
    // default) lighter and a touch looser, "soft" swaps in the rounded face.
    "--ex-heading": font === "soft" ? SOFT_FONT_STACK : "var(--ex-font-sans)",
    "--ex-heading-weight": font === "elegant" ? "500" : "700",
    "--ex-heading-tracking": font === "elegant" ? "-0.035em" : "-0.045em",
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
  const price = (service: Service) =>
    service.priceCents === 0 ? "Free" : formatServicePrice(service, business.currency);
  const groups = groupServices(
    categories,
    services.filter((service) => service.isVisible),
  );
  const rooms: Room[] = groups.map((group) => ({
    id: group.category?.id ?? "other",
    name: group.category?.name ?? "More services",
    rows: group.services.map((service) => ({
      id: service.id,
      name: service.name,
      description: service.description,
      duration: formatDuration(service.durationMinutes),
      price: price(service),
    })),
  }));
  const showMenu = shown.has("services") && rooms.length > 0;

  // The hang: services with their own photo, one per category, up to six.
  // Owners without service photos can use "Featured treatments" instead.
  let works: Work[] = groups
    .map((group) => {
      const service = group.services.find((item) => item.imageUrl);
      if (!service) return null;
      return {
        id: service.id,
        name: service.name,
        description: service.description,
        image: service.imageUrl,
        price: price(service),
        duration: formatDuration(service.durationMinutes),
        category: group.category?.name ?? "",
        menuHref: showMenu ? `#menu-${group.category?.id ?? "other"}` : book,
        bookHref: book,
      };
    })
    .filter((item): item is Work => item !== null)
    .slice(0, 6);
  if (!works.length) {
    works = sectionItems(content, "services", "highlights")
      .filter((item) => item.image && item.title)
      .map((item, index) => {
        const match = rooms.find((room) => room.name.toLowerCase() === item.title.toLowerCase());
        return {
          id: `highlight-${index}`,
          name: item.title,
          description: "",
          image: item.image,
          price: match ? `${match.rows.length} services` : "",
          duration: "",
          category: "",
          menuHref: match ? `#menu-${match.id}` : showMenu ? "#menu" : book,
          bookHref: book,
        };
      });
  }
  const showWorks = shown.has("services") && works.length > 0;

  // ---------- Story, people, work ----------
  const aboutBody = text("about", "body");
  const showAbout = shown.has("about") && Boolean(aboutBody);
  const facts = shown.has("about")
    ? sectionItems(content, "about", "facts")
        .filter((item) => item.value)
        .map((item) => ({ value: item.value, label: item.label ?? "" }))
    : [];

  const serviceName = new Map(services.map((service) => [service.id, service.name] as const));
  const people: Artist[] = staff
    .filter((person) => person.isVisible)
    .sort((a, b) => a.position - b.position)
    .map((person) => ({
      id: person.id,
      name: person.name,
      role: person.role,
      bio: person.bio,
      photo: person.photoUrl,
      specialities: person.serviceIds
        .map((id) => serviceName.get(id))
        .filter((name): name is string => Boolean(name))
        .slice(0, 3),
    }));
  const showTeam = shown.has("team") && people.length > 0;

  const galleryImages = sectionItems(content, "gallery", "images")
    .filter((item) => item.image)
    .map((item) => ({ image: item.image, caption: item.caption ?? "" }));
  const showGallery = shown.has("gallery") && galleryImages.length > 0;

  const reviews = sectionItems(content, "reviews", "items")
    .filter((item) => item.quote)
    .map((item) => ({ quote: item.quote, name: item.name ?? "", source: item.source ?? "", rating: reviewRating(item) }));
  const showReviews = shown.has("reviews") && reviews.length > 0;

  const faqs = sectionItems(content, "faqs", "items")
    .filter((item) => item.question && item.answer)
    .map((item) => ({ question: item.question, answer: item.answer }));
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const showVisit =
    (shown.has("visit") || shown.has("contact")) && Boolean(address || hours.length || business.phone || business.email);
  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const showHero = shown.has("hero");
  const showClose = shown.has("booking");

  // "Open Tue – Sat" style line for the close, from the hours.
  const openDays = days.filter((day) => day.text !== "Closed");
  const openLine =
    openDays.length && shown.has("visit")
      ? `Open ${openDays.length === 7 ? "every day" : `${openDays[0].label.slice(0, 3)} – ${openDays[openDays.length - 1].label.slice(0, 3)}`}${business.address.line1 ? ` · ${business.address.line1}` : ""}`
      : "";

  // ---------- Navigation ----------
  const nav: NavLink[] = [
    showMenu ? { href: "#menu", label: "Services" } : showWorks ? { href: "#services", label: "Services" } : null,
    showAbout ? { href: "#about", label: "About" } : null,
    showGallery ? { href: "#work", label: "Work" } : null,
    showTeam ? { href: "#team", label: "Team" } : null,
    showVisit ? { href: "#contact", label: "Contact" } : null,
  ].filter((link): link is NavLink => link !== null);
  const pricesHref = showMenu ? "#menu" : null;

  return (
    <div id="exhibit" className={`${exhibitSans.variable} ${exhibitMono.variable} ${styles.root} min-h-screen`} style={style}>
      <a
        href="#main"
        className="sr-only z-50 bg-[var(--ex-ink)] px-4 py-3 text-[var(--ex-wall)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header name={business.name} logo={text("brand", "logo")} links={nav} bookHref={book} bookLabel={ctaLabel} />

      <main id="main">
        {showHero ? (
          <Hero
            id="top"
            name={business.name}
            headline={text("hero", "headline", business.name)}
            subheadline={text("hero", "subheadline")}
            tagline={text("hero", "tagline")}
            image={text("hero", "image")}
            mobileImage={text("hero", "mobileImage")}
            bookHref={book}
            ctaLabel={ctaLabel}
            pricesHref={pricesHref}
            street={business.address.line1.trim() || address}
            today={shown.has("visit") && hours.length ? <OpenToday days={days} timezone={business.timezone} /> : null}
          />
        ) : (
          <span id="top" />
        )}

        {showWorks ? <Works heading="What we do" intro={showMenu ? "" : text("services", "intro")} items={works} /> : null}

        {showAbout ? (
          <WallText
            heading={text("about", "heading", "About us")}
            body={aboutBody}
            image={text("about", "image")}
            name={business.name}
            facts={facts}
            demo={sample("about")}
          />
        ) : null}

        {showMenu ? (
          <RoomSheet
            rooms={rooms}
            heading={text("services", "heading", "Services & prices")}
            intro={text("services", "intro")}
            bookHref={book}
            bookLabel={ctaLabel}
          />
        ) : null}

        {showGallery ? (
          <Show heading={text("gallery", "heading", "Our work")} items={galleryImages} instagram={text("contact", "instagram")} />
        ) : null}

        {showTeam ? (
          <Artists heading={text("team", "heading", "Meet the team")} intro={text("team", "intro")} people={people} sample={demo} bookHref={book} />
        ) : null}

        {showReviews ? <VisitorsBook heading={text("reviews", "heading", "Kind words")} reviews={reviews} demo={sample("reviews")} /> : null}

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
                ? { slug: business.slug, demo, heading: text("contact", "heading", "Get in touch"), intro: text("contact", "intro") }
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
            phone={business.phone}
            phoneHref={phoneHref}
            whatsappHref={waHref}
            footnote={openLine}
          />
        ) : null}
      </main>

      <Footer
        name={business.name}
        statement={text("seo", "description") || text("hero", "subheadline")}
        links={nav}
        rooms={showMenu ? rooms.map((room) => ({ href: `#menu-${room.id}`, label: room.name })) : []}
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

    </div>
  );
}
