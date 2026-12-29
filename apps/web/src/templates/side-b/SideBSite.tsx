import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { Service, SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import { Curtain } from "./Curtain";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { TodayLamp } from "./Hours";
import { Lineup, type Person } from "./Lineup";
import { Nav } from "./Nav";
import { Questions } from "./Questions";
import { Sessions } from "./Sessions";
import { SetList, type ServiceSet } from "./SetList";
import { Story } from "./Story";
import { Visit } from "./Visit";
import { Words } from "./Words";
import { sideBDisplay, sideBSans } from "./fonts";
import type { NavLink, SocialLink } from "./parts";
import styles from "./sideb.module.css";

/**
 * Side B: a neighborhood hair salon imagined as a late-night listening room,
 * where every appointment has its own rhythm.
 *
 * The page moves between a dark stage (ink), the room (plum, the owner's main
 * colour) and cream paper for anything you need to read closely: prices,
 * questions, hours. The owner's accent is the electric green of a tuning eye,
 * used only for things that are switched on. See DESIGN.md.
 */

const INK = "#170c1b";
const CREAM = "#f4e8d4";
const LAMP = "#ff9a4d";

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

/** Ink or cream, whichever reads better on `ground`. */
function textOn(ground: string) {
  return contrast(INK, ground) >= contrast(CREAM, ground) ? INK : CREAM;
}

const HEX = /^#[0-9a-f]{6}$/i;

export function SideBSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") => sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, { primary: "#43163f", accent: "#8df5a6" });
  const storedFooter = content.brand?.footerColor;
  const footer = typeof storedFooter === "string" && HEX.test(storedFooter) ? storedFooter : INK;
  const font = brandFont(business);
  const onPlum = textOn(colors.primary);
  const style = {
    "--sb-ink": INK,
    "--sb-cream": CREAM,
    "--sb-lamp": LAMP,
    "--sb-plum": colors.primary,
    "--sb-on-plum": onPlum,
    // What the curtain falls into outside the spot: dark, unless the owner's colour takes dark text.
    "--sb-shade": onPlum === CREAM ? INK : colors.primary,
    "--sb-lit": colors.accent,
    "--sb-on-lit": textOn(colors.accent),
    // The needle and lamps sit on ink; a dark accent would vanish there.
    "--sb-lit-on-ink": contrast(colors.accent, INK) >= 3 ? colors.accent : CREAM,
    "--sb-footer": footer,
    "--sb-on-footer": textOn(footer),
    // The shared contact form reads these.
    "--brand": INK,
    "--accent": colors.accent,
    // Anybody is the template's voice, so "elegant" (the platform default)
    // keeps it; "modern" sets headlines in heavy Hanken Grotesk, "soft" in
    // the shared rounded face.
    "--sb-display": font === "elegant" ? "var(--sb-font-display)" : font === "soft" ? SOFT_FONT_STACK : "var(--sb-font-sans)",
    "--sb-display-weight": font === "elegant" ? "560" : "700",
  } as React.CSSProperties;

  // ---------- Booking and contact ----------
  const book = bookingHref(business);
  const ctaLabel = text("hero", "ctaLabel", "Book now");
  const address = formatAddress(business.address);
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
  const sets: ServiceSet[] = groups.map((group) => {
    const pictured = group.services.find((service) => service.imageUrl);
    return {
      id: `set-${group.category?.id ?? "other"}`,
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
  const showServices = shown.has("services") && sets.length > 0;

  // ---------- Work, story, people ----------
  const work = shown.has("gallery")
    ? sectionItems(content, "gallery", "images")
        .filter((item) => item.image)
        .map((item) => ({ image: item.image, caption: item.caption ?? "" }))
    : [];

  const aboutBody = text("about", "body");
  const showAbout = shown.has("about") && Boolean(aboutBody.trim());
  const facts = sectionItems(content, "about", "facts")
    .filter((item) => item.value)
    .map((item) => ({ value: item.value, label: item.label ?? "" }))
    .slice(0, 4);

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

  const reviews = sectionItems(content, "reviews", "items")
    .filter((item) => item.quote)
    .map((item) => ({ quote: item.quote, name: item.name ?? "", source: item.source ?? "", rating: reviewRating(item) }));
  const showReviews = shown.has("reviews") && reviews.length > 0;

  const faqs = sectionItems(content, "faqs", "items")
    .filter((item) => item.question && item.answer)
    .map((item) => ({ question: item.question, answer: item.answer }));
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const showVisit = (shown.has("visit") || shown.has("contact")) && Boolean(address || days.length || business.phone || business.email || showForm);
  const askHref = showVisit ? "#contact" : null;
  const showHero = shown.has("hero");

  // ---------- Navigation ----------
  const nav: NavLink[] = [
    showServices ? { href: "#services", label: "Services" } : null,
    work.length ? { href: "#work", label: "Work" } : null,
    showAbout ? { href: "#about", label: "About" } : null,
    showTeam ? { href: "#team", label: "Team" } : null,
    showVisit ? { href: "#contact", label: "Visit" } : null,
  ].filter((link): link is NavLink => link !== null);

  return (
    <div id="side-b" data-hero={showHero} className={`${sideBDisplay.variable} ${sideBSans.variable} ${styles.root} min-h-screen`} style={style}>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-[var(--sb-cream)] px-5 py-3 font-bold text-[var(--sb-ink)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Nav name={business.name} logo={text("brand", "logo")} links={nav} bookHref={book} bookLabel={ctaLabel} hasHero={showHero} />

      <main id="main">
        {showHero ? (
          <Hero
            tagline={text("hero", "tagline")}
            headline={text("hero", "headline", business.name)}
            subheadline={text("hero", "subheadline")}
            image={text("hero", "image")}
            mobileImage={text("hero", "mobileImage")}
            name={business.name}
            bookHref={book}
            ctaLabel={ctaLabel}
            pricesHref={showServices ? "#services" : null}
            today={days.length ? <TodayLamp days={days} timezone={business.timezone} className="mt-7" /> : null}
          />
        ) : null}

        {showServices ? (
          <SetList
            heading={text("services", "heading", "Services & prices")}
            intro={text("services", "intro")}
            sets={sets}
            bookHref={book}
            bookLabel={ctaLabel}
            askHref={askHref}
          />
        ) : null}

        {work.length ? <Sessions heading={text("gallery", "heading", "Our work")} items={work} instagram={text("contact", "instagram")} /> : null}

        {showAbout ? (
          <Story
            heading={text("about", "heading", "About us")}
            body={aboutBody}
            image={text("about", "image")}
            name={business.name}
            facts={facts}
            sample={sample("about")}
          />
        ) : null}

        {showTeam ? <Lineup heading={text("team", "heading", "Meet the team")} intro={text("team", "intro")} people={people} sample={demo} /> : null}

        {showReviews ? <Words heading={text("reviews", "heading", "Kind words")} reviews={reviews} sample={sample("reviews")} /> : null}

        {showFaqs ? <Questions heading={text("faqs", "heading", "Good to know")} items={faqs} askHref={askHref} /> : null}

        {showVisit ? (
          <Visit
            heading={text("visit", "heading", "Visit us")}
            directions={shown.has("visit") ? text("visit", "directions") : ""}
            street={business.address.line1.trim()}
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
          <Curtain
            heading={text("booking", "heading", "Ready for your next appointment?")}
            body={text("booking", "body")}
            bookHref={book}
            ctaLabel={text("booking", "ctaLabel", ctaLabel)}
            onlineBooking={business.bookingMode !== "none"}
            phone={business.phone}
            phoneHref={phoneHref}
            whatsappHref={waHref}
          />
        ) : null}
      </main>

      <Footer
        name={business.name}
        logo={text("brand", "footerLogo")}
        statement={text("seo", "description") || text("hero", "subheadline")}
        links={nav}
        address={address}
        phone={business.phone}
        phoneHref={phoneHref}
        email={business.email}
        policies={[business.policiesText, business.termsText].filter(Boolean).join("\n\n")}
      />
    </div>
  );
}
