import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { Service, SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import { CallSheet, type Department } from "./CallSheet";
import { ContactSheet } from "./ContactSheet";
import { Credits, type Person } from "./Credits";
import { EndCredits } from "./EndCredits";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { LastShot } from "./LastShot";
import { Location } from "./Location";
import { Questions } from "./Questions";
import { TodayLine } from "./Showtimes";
import { SplitScreen } from "./SplitScreen";
import { Subtitles } from "./Subtitles";
import { takeOneText, takeOneTitle } from "./fonts";
import type { NavLink, SocialLink } from "./parts";
import styles from "./takeone.module.css";

/**
 * Take One: an independent film studio's visual language, reimagined as a
 * hair salon.
 *
 * The page cuts between a dark screening room (deep green-black) and a bright
 * set (white studio light, or the owner's accent as a sheet of backdrop
 * paper). The owner's main colour is the lamp: it lights titles in the dark,
 * every Book button, and the whole of the last shot.
 */

const ROOM = "#0d1d1a";
const SET = "#f3f5f1";

function luminance(hex: string) {
  const channel = (start: number) => {
    const c = parseInt(hex.slice(start, start + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Room or set, whichever reads better on `ground`. */
function textOn(ground: string) {
  return contrast(ROOM, ground) >= contrast(SET, ground) ? ROOM : SET;
}

const HEX = /^#[0-9a-f]{6}$/i;

export function TakeOneSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") => sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, { primary: "#ff9fb2", accent: "#b3ccb0" });
  const storedFooter = content.brand?.footerColor;
  const footer = typeof storedFooter === "string" && HEX.test(storedFooter) ? storedFooter : ROOM;
  const font = brandFont(business);
  const lampReads = contrast(colors.primary, ROOM) >= 3;
  const style = {
    "--to-room": ROOM,
    "--to-set": SET,
    "--to-lamp": colors.primary,
    "--to-on-lamp": textOn(colors.primary),
    // A lamp too dark to read in the room: titles go white and buttons get an outline.
    "--to-lamp-in-room": lampReads ? colors.primary : SET,
    "--to-btn-line": lampReads ? colors.primary : SET,
    "--to-paper": colors.accent,
    "--to-on-paper": textOn(colors.accent),
    "--to-footer": footer,
    "--to-on-footer": textOn(footer),
    "--to-footer-mark": contrast(colors.primary, footer) >= 3 ? colors.primary : textOn(footer),
    // The shared contact form reads these.
    "--brand": ROOM,
    "--accent": colors.accent,
    // The wide title face is the template's voice, so "elegant" (the platform
    // default) keeps it; "modern" sets titles in Hanken, "soft" in the rounded face.
    "--to-display": font === "elegant" ? "var(--to-font-title)" : font === "soft" ? SOFT_FONT_STACK : "var(--to-font-text)",
  } as React.CSSProperties;

  // ---------- Booking and contact ----------
  const book = bookingHref(business);
  const onlineBooking = business.bookingMode !== "none";
  const ctaLabel = text("hero", "ctaLabel", "Book now");
  const address = formatAddress(business.address);
  const street = business.address.line1.trim();
  const phoneHref = business.phone ? telHref(business.phone) : null;
  const whatsapp = text("contact", "whatsapp");
  const waHref = whatsapp ? whatsappHref(whatsapp, business.address.country) : null;
  const socials = (["instagram", "tiktok", "facebook"] as const)
    .map((key): SocialLink => ({ key, href: text("contact", key) }))
    .filter((item) => item.href);
  const days = shown.has("visit") && hours.length ? hoursByDay(hours) : [];

  // ---------- Services ----------
  const price = (service: Service) => (service.priceCents === 0 ? "Free" : formatServicePrice(service, business.currency));
  const groups = groupServices(
    categories,
    services.filter((service) => service.isVisible)
  );
  const departments: Department[] = groups.map((group) => {
    const pictured = group.services.find((service) => service.imageUrl);
    return {
      id: group.category?.id ?? "other",
      name: group.category?.name ?? (groups.length === 1 ? "Services" : "More services"),
      photo: pictured ? { src: pictured.imageUrl, alt: pictured.name } : null,
      rows: group.services.map((service) => ({
        id: service.id,
        name: service.name,
        description: service.description,
        duration: formatDuration(service.durationMinutes),
        price: price(service),
      })),
    };
  });
  const showServices = shown.has("services") && departments.length > 0;

  // ---------- Story, people, work ----------
  const aboutBody = text("about", "body");
  const showAbout = shown.has("about") && Boolean(aboutBody.trim());
  const facts = sectionItems(content, "about", "facts")
    .filter((item) => item.value)
    .map((item) => ({ value: item.value, label: item.label ?? "" }))
    .slice(0, 4);

  const serviceName = new Map(services.filter((service) => service.isVisible).map((service) => [service.id, service.name] as const));
  const people: Person[] = staff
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

  const work = shown.has("gallery")
    ? sectionItems(content, "gallery", "images")
        .filter((item) => item.image)
        .map((item) => ({ image: item.image, caption: item.caption ?? "" }))
    : [];

  const reviews = sectionItems(content, "reviews", "items")
    .filter((item) => item.quote)
    .map((item) => ({ quote: item.quote, name: item.name ?? "", source: item.source ?? "", rating: reviewRating(item) }));
  const showReviews = shown.has("reviews") && reviews.length > 0;

  const faqs = sectionItems(content, "faqs", "items")
    .filter((item) => item.question && item.answer)
    .map((item) => ({ question: item.question, answer: item.answer }));
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const showVisit = (shown.has("visit") || shown.has("contact")) && Boolean(address || days.length || business.phone || business.email || waHref || showForm);
  const askHref = showVisit ? "#contact" : null;

  // ---------- Navigation ----------
  const nav: NavLink[] = [
    showAbout ? { href: "#about", label: "About" } : null,
    work.length ? { href: "#work", label: "Work" } : null,
    showServices ? { href: "#services", label: "Services" } : null,
    showTeam ? { href: "#team", label: "Team" } : null,
    showVisit ? { href: "#contact", label: "Visit" } : null,
  ].filter((link): link is NavLink => link !== null);

  return (
    <div id="take-one" className={`${takeOneTitle.variable} ${takeOneText.variable} ${styles.root} min-h-screen`} style={style}>
      <a href="#main" className="sr-only z-50 bg-[var(--to-set)] px-5 py-3 font-semibold text-[var(--to-room)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Header name={business.name} logo={text("brand", "logo")} links={nav} bookHref={book} bookLabel={ctaLabel} />

      <main id="main">
        {shown.has("hero") ? (
          <Hero
            tagline={text("hero", "tagline")}
            headline={text("hero", "headline", business.name)}
            subheadline={text("hero", "subheadline")}
            image={text("hero", "image")}
            mobileImage={text("hero", "mobileImage")}
            bookHref={book}
            ctaLabel={ctaLabel}
            pricesHref={showServices ? "#services" : null}
            today={days.length ? <TodayLine days={days} timezone={business.timezone} /> : null}
          />
        ) : (
          <>
            <span id="top" />
            <h1 className="sr-only">{business.name}</h1>
          </>
        )}

        {showAbout ? (
          <SplitScreen heading={text("about", "heading", "About us")} body={aboutBody} image={text("about", "image")} name={business.name} facts={facts} demo={sample("about")} />
        ) : null}

        {work.length ? <ContactSheet heading={text("gallery", "heading", "Our work")} items={work} instagram={text("contact", "instagram")} /> : null}

        {showServices ? (
          <CallSheet
            heading={text("services", "heading", "Services and prices")}
            intro={text("services", "intro")}
            departments={departments}
            bookHref={book}
            bookLabel={ctaLabel}
            askHref={askHref}
          />
        ) : null}

        {showTeam ? <Credits heading={text("team", "heading", "The team")} intro={text("team", "intro")} people={people} sample={demo} /> : null}

        {showReviews ? <Subtitles heading={text("reviews", "heading", "Kind words")} reviews={reviews} demo={sample("reviews")} /> : null}

        {showFaqs ? <Questions heading={text("faqs", "heading", "Good to know")} items={faqs} askHref={askHref} /> : null}

        {showVisit ? (
          <Location
            heading={text("visit", "heading", "Visit us")}
            directions={shown.has("visit") ? text("visit", "directions") : ""}
            street={street}
            address={address}
            showMap={shown.has("visit") && sectionFlag(content, "visit", "showMap")}
            hours={days}
            timezone={business.timezone}
            phone={business.phone}
            phoneHref={phoneHref}
            email={business.email}
            whatsappHref={shown.has("contact") ? waHref : null}
            socials={shown.has("contact") ? socials : []}
            form={showForm ? { slug: business.slug, demo, heading: text("contact", "heading", "Send us a message"), intro: text("contact", "intro") } : null}
          />
        ) : null}

        {shown.has("booking") ? (
          <LastShot
            heading={text("booking", "heading", "Ready when you are.")}
            body={text("booking", "body")}
            bookHref={book}
            ctaLabel={text("booking", "ctaLabel", ctaLabel)}
            onlineBooking={onlineBooking}
            phone={business.phone}
            phoneHref={phoneHref}
            whatsappHref={waHref}
          />
        ) : null}
      </main>

      <EndCredits
        name={business.name}
        logo={text("brand", "footerLogo")}
        statement={text("seo", "description") || text("hero", "subheadline")}
        people={showTeam ? people : []}
        links={nav}
        address={address}
        phone={business.phone}
        phoneHref={phoneHref}
        email={business.email}
        hours={days}
        socials={socials}
        policies={[business.policiesText, business.termsText].filter(Boolean).join("\n\n")}
      />
    </div>
  );
}
