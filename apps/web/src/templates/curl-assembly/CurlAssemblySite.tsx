import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { Service, SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import { BackPage } from "./BackPage";
import { Colophon } from "./Colophon";
import { Contributors, type Person } from "./Contributors";
import { Cover } from "./Cover";
import { Feature } from "./Feature";
import { FieldGuide, type GuideSection } from "./FieldGuide";
import { Header } from "./Header";
import { OpenToday } from "./Hours";
import { Letter } from "./Letter";
import { Letters } from "./Letters";
import { Listings } from "./Listings";
import { Qa } from "./Qa";
import { caDisplay, caText } from "./fonts";
import type { Department, SocialLink } from "./parts";
import styles from "./ca.module.css";

/**
 * Curl Assembly: a neighbourhood curl studio presented like a lively city
 * culture magazine.
 *
 * The page is one issue. The cover sets the business name as a nameplate
 * with the contents beside the cover photo; every section after it is a
 * department with a kicker and page number, and the header's running head
 * names the one being read. Newsprint paper and black ink carry the page;
 * the owner's main colour is the spot ink, their accent the tint plate.
 */

const INK = "#141414";
const PAPER = "#f1f0ea";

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

/** Ink or paper, whichever reads better on `ground`. */
function textOn(ground: string) {
  return contrast(INK, ground) >= contrast(PAPER, ground) ? INK : PAPER;
}

const HEX = /^#[0-9a-f]{6}$/i;

/** Two-digit page numbers for the contents: 02, 03… (the cover is 01). */
const pageNumber = (index: number) => String(index + 2).padStart(2, "0");

export function CurlAssemblySite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") =>
    sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, { primary: "#f2462e", accent: "#9fd6f2" });
  const storedFooter = content.brand?.footerColor;
  const footer = typeof storedFooter === "string" && HEX.test(storedFooter) ? storedFooter : INK;
  const font = brandFont(business);
  const style = {
    "--ca-ink": INK,
    "--ca-paper": PAPER,
    "--ca-spot": colors.primary,
    "--ca-on-spot": textOn(colors.primary),
    // Spot-coloured numbers, rules and links on paper, when the spot reads there; ink otherwise.
    "--ca-spot-text": contrast(colors.primary, PAPER) >= 3 ? colors.primary : INK,
    "--ca-spot-on-ink": contrast(colors.primary, INK) >= 3 ? colors.primary : PAPER,
    "--ca-sky": colors.accent,
    "--ca-on-sky": textOn(colors.accent),
    "--ca-footer": footer,
    "--ca-on-footer": textOn(footer),
    "--ca-footer-spot": contrast(colors.primary, footer) >= 3 ? colors.primary : textOn(footer),
    // The shared contact form reads these.
    "--brand": INK,
    "--accent": colors.accent,
    // Big Shoulders is the template's headline ink for "elegant" (the
    // platform default) and "modern"; "soft" swaps headlines to the rounded
    // face. "modern" also sets reading copy in a plain sans instead of
    // Newsreader.
    "--ca-display": font === "soft" ? SOFT_FONT_STACK : "var(--ca-font-display), 'Arial Narrow', sans-serif",
    "--ca-display-weight": font === "soft" ? "700" : "800",
    "--ca-display-tracking": font === "soft" ? "-0.02em" : "-0.005em",
    "--ca-copy":
      font === "modern"
        ? 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
        : "var(--ca-font-text), Georgia, serif",
  } as React.CSSProperties;

  // ---------- Booking and contact ----------
  const book = bookingHref(business);
  const onlineBooking = business.bookingMode !== "none";
  const ctaLabel = text("hero", "ctaLabel", "Book now");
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
  const guide: GuideSection[] = groups.map((group) => {
    const pictured = group.services.find((item) => item.imageUrl);
    return {
      id: group.category?.id ?? "other",
      name: group.category?.name ?? "More services",
      plate: pictured ? { image: pictured.imageUrl, caption: pictured.name } : null,
      rows: group.services.map((service) => ({
        id: service.id,
        name: service.name,
        description: service.description,
        duration: formatDuration(service.durationMinutes),
        price: price(service),
      })),
    };
  });
  const showGuide = shown.has("services") && guide.length > 0;

  // ---------- Story, people, work ----------
  const aboutBody = text("about", "body");
  const showAbout = shown.has("about") && Boolean(aboutBody);
  const facts = shown.has("about")
    ? sectionItems(content, "about", "facts")
        .filter((item) => item.value)
        .map((item) => ({ value: item.value, label: item.label ?? "" }))
        .slice(0, 4)
    : [];

  const serviceName = new Map(services.map((service) => [service.id, service.name] as const));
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
  const showGallery = work.length > 0;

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
  const askHref = showVisit ? "#contact" : null;
  const showCover = shown.has("hero");
  const showBack = shown.has("booking");

  // "Open Tuesday to Saturday" for the back page.
  const openDays = days.filter((day) => day.text !== "Closed");
  const openLine =
    openDays.length && shown.has("visit")
      ? `Open ${openDays.length === 7 ? "every day" : `${openDays[0].label} to ${openDays[openDays.length - 1].label}`}`
      : "";

  // ---------- The issue's departments, in page order ----------
  const planned: Omit<Department, "number">[] = [
    showAbout ? { id: "about", label: "About", department: "Editor's letter", title: text("about", "heading", "Our story") } : null,
    showGallery ? { id: "work", label: "Work", department: "The photo feature", title: text("gallery", "heading", "Our work") } : null,
    showGuide ? { id: "services", label: "Prices", department: "The field guide", title: text("services", "heading", "Services & prices") } : null,
    showTeam ? { id: "team", label: "Team", department: "Contributors", title: text("team", "heading", "Meet the team") } : null,
    showReviews ? { id: "reviews", label: "Reviews", department: "Letters", title: text("reviews", "heading", "Kind words") } : null,
    showFaqs ? { id: "faqs", label: "FAQs", department: "Q&A", title: text("faqs", "heading", "Good to know") } : null,
    showVisit ? { id: "contact", label: "Visit", department: "Listings", title: text("visit", "heading", "Visit us") } : null,
  ].filter((item): item is Omit<Department, "number"> => item !== null);
  const departments: Department[] = planned.map((item, index) => ({ ...item, number: pageNumber(index) }));
  const dept = (id: string) => departments.find((item) => item.id === id) as Department;
  // The wide-screen header skips the reviews and FAQs to stay on one line; the contents list everything.
  const navIds = departments.filter((item) => item.id !== "reviews" && item.id !== "faqs").map((item) => item.id);

  return (
    <div id="curl-assembly" className={`${caDisplay.variable} ${caText.variable} ${styles.root} min-h-screen`} style={style}>
      <a
        href="#main"
        className="sr-only z-50 bg-[var(--ca-ink)] px-4 py-3 text-[var(--ca-paper)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header
        name={business.name}
        logo={text("brand", "logo")}
        departments={departments}
        navIds={navIds}
        bookHref={book}
        bookLabel={ctaLabel}
      />

      <main id="main">
        {showCover ? (
          <Cover
            name={business.name}
            tagline={text("hero", "tagline")}
            headline={text("hero", "headline", business.name)}
            subheadline={text("hero", "subheadline")}
            image={text("hero", "image")}
            mobileImage={text("hero", "mobileImage")}
            bookHref={book}
            ctaLabel={ctaLabel}
            pricesHref={showGuide ? "#services" : null}
            today={shown.has("visit") && hours.length ? <OpenToday days={days} timezone={business.timezone} /> : null}
            contents={departments}
          />
        ) : (
          <span id="top" />
        )}

        {showAbout ? (
          <Letter
            department={dept("about")}
            heading={text("about", "heading", "Our story")}
            body={aboutBody}
            image={text("about", "image")}
            name={business.name}
            facts={facts}
            demo={sample("about")}
          />
        ) : null}

        {showGallery ? (
          <Feature department={dept("work")} heading={text("gallery", "heading", "Our work")} items={work} instagram={text("contact", "instagram")} />
        ) : null}

        {showGuide ? (
          <FieldGuide
            department={dept("services")}
            heading={text("services", "heading", "Services & prices")}
            intro={text("services", "intro")}
            sections={guide}
            bookHref={book}
            bookLabel={ctaLabel}
            askHref={askHref}
          />
        ) : null}

        {showTeam ? (
          <Contributors department={dept("team")} heading={text("team", "heading", "Meet the team")} intro={text("team", "intro")} people={people} demo={demo} />
        ) : null}

        {showReviews ? <Letters department={dept("reviews")} heading={text("reviews", "heading", "Kind words")} reviews={reviews} demo={sample("reviews")} /> : null}

        {showFaqs ? <Qa department={dept("faqs")} heading={text("faqs", "heading", "Good to know")} items={faqs} askHref={askHref} /> : null}

        {showVisit ? (
          <Listings
            department={dept("contact")}
            heading={text("visit", "heading", "Visit us")}
            directions={shown.has("visit") ? text("visit", "directions") : ""}
            street={business.address.line1.trim()}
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
                ? { slug: business.slug, demo, heading: text("contact", "heading", "Write to us"), intro: text("contact", "intro") }
                : null
            }
          />
        ) : null}

        {showBack ? (
          <BackPage
            heading={text("booking", "heading", "Your chair is waiting.")}
            body={text("booking", "body")}
            bookHref={book}
            ctaLabel={text("booking", "ctaLabel", ctaLabel)}
            onlineBooking={onlineBooking}
            phone={business.phone}
            phoneHref={phoneHref}
            whatsappHref={waHref}
            footnote={openLine}
            buttonTone={textOn(colors.primary) === INK ? "ink" : "paper"}
          />
        ) : null}
      </main>

      <Colophon
        name={business.name}
        logo={text("brand", "footerLogo")}
        statement={text("seo", "description") || text("hero", "subheadline")}
        departments={departments}
        categories={showGuide ? guide.map((section) => ({ href: `#menu-${section.id}`, label: section.name })) : []}
        address={address}
        phone={business.phone}
        phoneHref={phoneHref}
        email={business.email}
        hours={shown.has("visit") ? days : []}
        socials={socials}
        bookHref={book}
        bookLabel={ctaLabel}
        policies={[business.policiesText, business.termsText].filter(Boolean).join("\n\n")}
        buttonTone={textOn(footer) === PAPER ? "paper" : "spot"}
      />
    </div>
  );
}
