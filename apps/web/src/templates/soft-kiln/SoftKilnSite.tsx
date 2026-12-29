import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import { Answers } from "./Answers";
import { Close } from "./Close";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Makers, type Person } from "./Makers";
import { Menu, type MenuGroup } from "./Menu";
import { Shelves } from "./Shelves";
import { Story } from "./Story";
import { Visit } from "./Visit";
import { Words, type Review } from "./Words";
import { kilnDisplay, kilnSans } from "./fonts";
import type { NavLink, SocialLink } from "./parts";
import styles from "./kiln.module.css";

/**
 * Soft Kiln: a nail studio imagined as a working ceramics workshop, where
 * each finish has the character of a hand-glazed object.
 *
 * Two kinds of surface make the page. Matte clay (speckled stoneware, bare
 * terracotta) carries everything you read. Wet glaze, in the owner's two brand
 * colors, is poured in three places only: over the hero photo, behind the
 * client reviews and at the final booking call. The glaze's edge and its
 * reflections are neutral images laid over a flat color (see
 * scripts/soft-kiln-textures.py), so any brand color looks fired.
 */

const INK = "#241a1b";
const SLIP = "#f8f5f1";
const CLAY = "#e4e0dc";
const TERRACOTTA = "#d39c84";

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

/** Dark ink or white slip, whichever reads better on `ground`. */
function textOn(ground: string) {
  return contrast(INK, ground) >= contrast(SLIP, ground) ? INK : SLIP;
}

const HEX = /^#[0-9a-f]{6}$/i;

export function SoftKilnSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") => sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, { primary: "#1f3aa3", accent: "#a9d6cb" });
  const storedFooter = content.brand?.footerColor;
  const foot = typeof storedFooter === "string" && HEX.test(storedFooter) ? storedFooter : TERRACOTTA;
  const font = brandFont(business);
  const style = {
    "--sk-ink": INK,
    "--sk-slip": SLIP,
    "--sk-clay": CLAY,
    "--sk-terracotta": TERRACOTTA,
    "--sk-glaze": colors.primary,
    "--sk-on-glaze": textOn(colors.primary),
    "--sk-second": colors.accent,
    "--sk-on-second": textOn(colors.accent),
    "--sk-foot": foot,
    "--sk-on-foot": textOn(foot),
    // The shared contact form reads these.
    "--brand": INK,
    "--accent": colors.accent,
    // Averia is the template's voice, so "elegant" (the platform default)
    // keeps it; "modern" sets headings in Albert Sans, "soft" in the rounded face.
    "--sk-display": font === "elegant" ? "var(--sk-font-display)" : font === "soft" ? SOFT_FONT_STACK : "var(--sk-font-sans)",
  } as React.CSSProperties;

  // ---------- Booking and contact ----------
  const book = bookingHref(business);
  // Our own booking page can open on a service; an outside link can't.
  const ownBooking = book.startsWith("/");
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
  const grouped = groupServices(
    categories,
    services.filter((service) => service.isVisible)
  );
  const groups: MenuGroup[] = grouped.map((group) => {
    const pictured = group.services.find((service) => service.imageUrl);
    return {
      id: group.category?.id ?? "other",
      name: group.category?.name ?? (grouped.length === 1 ? "Services" : "More services"),
      photo: pictured ? { src: pictured.imageUrl, alt: pictured.name } : null,
      rows: group.services.map((service) => ({
        id: service.id,
        name: service.name,
        description: service.description,
        duration: formatDuration(service.durationMinutes),
        price: service.priceCents === 0 ? "Free" : formatServicePrice(service, business.currency),
        unpriced: service.priceCents == null,
        href: ownBooking && service.isBookable ? `${book}?service=${encodeURIComponent(service.id)}` : null,
      })),
    };
  });
  const showMenu = shown.has("services") && groups.length > 0;

  // ---------- Story, people, work ----------
  const aboutBody = text("about", "body");
  const showAbout = shown.has("about") && Boolean(aboutBody);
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
  const showGallery = work.length > 0;

  const reviews: Review[] = sectionItems(content, "reviews", "items")
    .filter((item) => item.quote)
    .map((item) => ({ quote: item.quote, name: item.name ?? "", source: item.source ?? "", rating: reviewRating(item) }));
  const showReviews = shown.has("reviews") && reviews.length > 0;

  const faqs = sectionItems(content, "faqs", "items")
    .filter((item) => item.question && item.answer)
    .map((item) => ({ question: item.question, answer: item.answer }));
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const showVisit =
    (shown.has("visit") && Boolean(address || days.length)) || (shown.has("contact") && Boolean(showForm || business.phone || business.email || waHref || socials.length));
  const askHref = showVisit ? "#contact" : null;
  const showClose = shown.has("booking");

  // ---------- Navigation ----------
  const nav: NavLink[] = [
    showMenu ? { href: "#menu", label: "Services" } : null,
    showGallery ? { href: "#work", label: "Work" } : null,
    showAbout ? { href: "#about", label: "Studio" } : null,
    showTeam ? { href: "#team", label: "Team" } : null,
    showVisit ? { href: "#contact", label: "Visit" } : null,
  ].filter((link): link is NavLink => link !== null);

  return (
    <div id="soft-kiln" className={`${kilnDisplay.variable} ${kilnSans.variable} ${styles.root} min-h-screen`} style={style}>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-[var(--sk-ink)] px-5 py-3 font-semibold text-[var(--sk-slip)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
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
            name={business.name}
            bookHref={book}
            ctaLabel={ctaLabel}
            pricesHref={showMenu ? "#menu" : null}
            days={days}
            timezone={business.timezone}
          />
        ) : (
          <span id="top" />
        )}

        {showMenu ? (
          <Menu
            heading={text("services", "heading", "Services and prices")}
            intro={text("services", "intro")}
            groups={groups}
            bookHref={book}
            bookLabel={ctaLabel}
            askHref={askHref}
          />
        ) : null}

        {showGallery ? <Shelves heading={text("gallery", "heading", "Off the shelf")} items={work} instagram={text("contact", "instagram")} /> : null}

        {showAbout ? (
          <Story heading={text("about", "heading", "The studio")} body={aboutBody} image={text("about", "image")} name={business.name} facts={facts} demo={sample("about")} />
        ) : null}

        {showTeam ? <Makers heading={text("team", "heading", "The team")} intro={text("team", "intro")} people={people} sample={demo} /> : null}

        {showReviews ? <Words heading={text("reviews", "heading", "From our clients")} reviews={reviews} demo={sample("reviews")} /> : null}

        {showFaqs ? <Answers heading={text("faqs", "heading", "Good to know")} items={faqs} askHref={askHref} /> : null}

        {showVisit ? (
          <Visit
            heading={text("visit", "heading", "Visit the studio")}
            directions={shown.has("visit") ? text("visit", "directions") : ""}
            street={shown.has("visit") ? street : ""}
            address={shown.has("visit") ? address : ""}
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

        {showClose ? (
          <Close
            heading={text("booking", "heading", "Ready when you are.")}
            body={text("booking", "body")}
            bookHref={book}
            ctaLabel={text("booking", "ctaLabel", ctaLabel)}
            phone={business.phone}
            phoneHref={phoneHref}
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
        hours={days}
        socials={socials}
        policies={[business.policiesText, business.termsText].filter(Boolean).join("\n\n")}
      />
    </div>
  );
}
