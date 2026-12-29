import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { Service, SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import { Close } from "./Close";
import { Faq } from "./Faq";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { OpenToday } from "./Hours";
import { Gallery } from "./Gallery";
import { PriceBoard, type Board } from "./PriceBoard";
import { Signature, type Signature as SignatureItem } from "./Signature";
import { Story } from "./Story";
import { Team, type Person } from "./Team";
import { Visit } from "./Visit";
import { Words } from "./Words";
import { lidoSans, lidoSerif, lidoSign } from "./fonts";
import type { NavLink, SocialLink } from "./parts";
import styles from "./lido.module.css";

/**
 * Lido: a warm one-page site for an independent salon in an old corner café.
 *
 * Warm cream and plum ink carry the page. The owner's main colour (butter
 * yellow by default) is the signature, used in a few large moments: the shop
 * fascia, the client words, the close. Plum is the one dark moment (the price
 * menu) and the footer; the owner's accent (peach) and sage are quiet tints.
 * The café's old tiles appear as one slim tile row under the hero's photos
 * and again at the close.
 */

const INK = "#3a1d2e";
const CREAM = "#fff7ea";
const SAGE = "#c3cfa3";
/** The price menu's ground: a touch lighter than the ink. */
const PLUM = "#40202f";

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

/** Plum ink or cream, whichever reads better on `ground`. */
function textOn(ground: string) {
  return contrast(INK, ground) >= contrast(CREAM, ground) ? INK : CREAM;
}

const HEX = /^#[0-9a-f]{6}$/i;

export function LidoSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") =>
    sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, { primary: "#f5d77c", accent: "#f6b9a0" });
  const storedFooter = content.brand?.footerColor;
  const footer = typeof storedFooter === "string" && HEX.test(storedFooter) ? storedFooter : INK;
  // Book buttons are plum, unless the owner's main colour is too dark for plum to stand out on it.
  const plumBook = contrast(INK, colors.primary) >= 3;
  const font = brandFont(business);
  const style = {
    "--lido-ink": INK,
    "--lido-cream": CREAM,
    "--lido-sage": SAGE,
    "--lido-plum": PLUM,
    "--lido-butter": colors.primary,
    "--lido-on-butter": textOn(colors.primary),
    "--lido-peach": colors.accent,
    "--lido-book": plumBook ? INK : CREAM,
    // Buttons on the plum grounds (price menu, footer): the main colour when it
    // shows up on plum, otherwise cream.
    "--lido-pop": contrast(colors.primary, PLUM) >= 3 ? colors.primary : CREAM,
    "--lido-on-pop": contrast(colors.primary, PLUM) >= 3 ? textOn(colors.primary) : INK,
    "--lido-on-book": plumBook ? CREAM : INK,
    "--lido-footer": footer,
    "--lido-on-footer": textOn(footer),
    "--lido-footer-mark": contrast(colors.primary, footer) >= 3 ? colors.primary : textOn(footer),
    // The footer's Book button is checked against the footer's own colour.
    "--lido-footer-pop": contrast(colors.primary, footer) >= 3 ? colors.primary : textOn(footer),
    "--lido-on-footer-pop": contrast(colors.primary, footer) >= 3 ? textOn(colors.primary) : footer,
    // The shared contact form reads these.
    "--brand": INK,
    "--accent": colors.accent,
    // Young Serif is the template's voice, so "elegant" (the platform
    // default) keeps it; "modern" sets headlines in Figtree, "soft" in the
    // rounded face. The painted sign (Shrikhand) stays either way.
    "--lido-display": font === "elegant" ? "var(--lido-font-serif)" : font === "soft" ? SOFT_FONT_STACK : "var(--lido-font-sans)",
    "--lido-display-weight": font === "elegant" ? "400" : "700",
    "--lido-display-tracking": font === "elegant" ? "-0.015em" : "-0.03em",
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
  const boards: Board[] = groups.map((group) => ({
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
  const showMenu = shown.has("services") && boards.length > 0;

  // Signature services: one per category, the first service with its own photo.
  let signature: SignatureItem[] = groups
    .map((group) => {
      const service = group.services.find((item) => item.imageUrl);
      if (!service) return null;
      const id = group.category?.id ?? "other";
      return {
        id: service.id,
        name: group.category?.name ?? service.name,
        description: service.description,
        image: service.imageUrl,
        feature: [service.name, price(service), formatDuration(service.durationMinutes)].join(" · "),
        count: `${group.services.length} ${group.services.length === 1 ? "service" : "services"}`,
        menuHref: showMenu ? `#menu-${id}` : book,
      };
    })
    .filter((item): item is SignatureItem => item !== null)
    .slice(0, 7);
  if (!signature.length) {
    signature = sectionItems(content, "services", "highlights")
      .filter((item) => item.image && item.title)
      .map((item, index) => {
        const match = boards.find((board) => board.name.toLowerCase() === item.title.toLowerCase());
        return {
          id: `highlight-${index}`,
          name: item.title,
          description: "",
          image: item.image,
          feature: "",
          count: match ? `${match.rows.length} services` : "",
          menuHref: match ? `#menu-${match.id}` : showMenu ? "#menu" : book,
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

  const galleryImages = shown.has("gallery")
    ? sectionItems(content, "gallery", "images")
        .filter((item) => item.image)
        .map((item) => ({ image: item.image, caption: item.caption ?? "" }))
    : [];
  // With a full gallery, its first photo joins the hero's window and the
  // gallery shows the rest; a short gallery keeps every photo for itself.
  const lendToHero = galleryImages.length >= 7;
  const work = lendToHero ? galleryImages.slice(1) : galleryImages;
  const showGallery = work.length > 0;

  const reviews = sectionItems(content, "reviews", "items")
    .filter((item) => item.quote)
    .map((item) => ({ quote: item.quote, name: item.name ?? "", source: item.source ?? "" }));
  const showReviews = shown.has("reviews") && reviews.length > 0;

  const faqs = sectionItems(content, "faqs", "items")
    .filter((item) => item.question && item.answer)
    .map((item) => ({ question: item.question, answer: item.answer }));
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const showVisit =
    (shown.has("visit") || shown.has("contact")) && Boolean(address || hours.length || business.phone || business.email);
  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const askHref = showVisit ? "#contact" : null;
  const showHero = shown.has("hero");
  const showClose = shown.has("booking");

  // "Open Tuesday to Saturday on North Street" style line for the close.
  const openDays = days.filter((day) => day.text !== "Closed");
  const openLine =
    openDays.length && shown.has("visit")
      ? `Open ${openDays.length === 7 ? "every day" : `${openDays[0].label} to ${openDays[openDays.length - 1].label}`}${business.address.line1 ? ` on ${business.address.line1.replace(/^\d+[a-z]?\s+/i, "")}` : ""}.`
      : "";

  // ---------- Navigation ----------
  const nav: NavLink[] = [
    showSignature ? { href: "#services", label: "Services" } : showMenu ? { href: "#menu", label: "Services" } : null,
    showAbout ? { href: "#about", label: "Our story" } : null,
    showGallery ? { href: "#work", label: "Our work" } : null,
    showTeam ? { href: "#team", label: "Team" } : null,
    showVisit ? { href: "#contact", label: "Contact" } : null,
  ].filter((link): link is NavLink => link !== null);

  return (
    <div id="lido" className={`${lidoSerif.variable} ${lidoSign.variable} ${lidoSans.variable} ${styles.root} min-h-screen`} style={style}>
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-[var(--lido-ink)] px-4 py-3 text-[var(--lido-cream)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header
        name={business.name}
        logo={text("brand", "logo")}
        links={nav}
        bookHref={book}
        bookLabel={ctaLabel}
        signId={showHero ? "lido-sign" : null}
      />

      <main id="main">
        {showHero ? (
          <Hero
              id="top"
              signId="lido-sign"
              name={business.name}
              headline={text("hero", "headline", business.name)}
              subheadline={text("hero", "subheadline")}
              tagline={text("hero", "tagline")}
              image={text("hero", "image")}
              street={address}
              mobileImage={text("hero", "mobileImage")}
              second={lendToHero ? galleryImages[0] : null}
              bookHref={book}
              ctaLabel={ctaLabel}
              pricesHref={showMenu ? "#menu" : null}
              today={shown.has("visit") && hours.length ? <OpenToday days={days} timezone={business.timezone} /> : null}
            />
        ) : (
          <span id="top" />
        )}

        {showAbout ? (
          <Story
            heading={text("about", "heading", "Our story")}
            body={aboutBody}
            image={text("about", "image")}
            name={business.name}
            facts={facts}
            demo={sample("about")}
          />
        ) : null}

        {showSignature ? <Signature heading="What we're good at" items={signature} bookHref={book} /> : null}

        {showMenu ? (
          <PriceBoard
            boards={boards}
            heading={text("services", "heading", "Prices")}
            intro={text("services", "intro")}
            bookHref={book}
            bookLabel={ctaLabel}
            askHref={askHref}
          />
        ) : null}

        {showGallery ? <Gallery heading={text("gallery", "heading", "Our work")} items={work} instagram={text("contact", "instagram")} /> : null}

        {showTeam ? <Team heading={text("team", "heading", "Meet the team")} intro={text("team", "intro")} people={people} sample={demo} bookHref={book} /> : null}

        {showReviews ? <Words heading={text("reviews", "heading", "Kind words")} reviews={reviews} demo={sample("reviews")} /> : null}

        {showFaqs ? <Faq heading={text("faqs", "heading", "Good to know")} items={faqs} askHref={askHref} /> : null}

        {showVisit ? (
          <Visit
            heading={text("visit", "heading", "Come and find us")}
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
                ? { slug: business.slug, demo, heading: text("contact", "heading", "Ask us anything"), intro: text("contact", "intro") }
                : null
            }
          />
        ) : null}

        {showClose ? (
          <Close
            heading={text("booking", "heading", "Ready when you are.")}
            body={text("booking", "body")}
            bookHref={book}
            ctaLabel={text("booking", "ctaLabel", ctaLabel)}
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
        logo={text("brand", "footerLogo")}
        statement={text("seo", "description") || text("hero", "subheadline")}
        links={nav}
        categories={showMenu ? boards.map((board) => ({ href: `#menu-${board.id}`, label: board.name })) : []}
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
