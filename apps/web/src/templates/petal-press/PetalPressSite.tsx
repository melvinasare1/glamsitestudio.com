import { formatAddress, formatDuration, formatMoney, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { Service, SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import { About } from "./About";
import { Close } from "./Close";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Makers, type Maker } from "./Makers";
import { Packets, type Packet } from "./Packets";
import { Bloom, PrintDefs } from "./Print";
import { Questions } from "./Questions";
import { Reviews } from "./Reviews";
import { Visit } from "./Visit";
import { Work } from "./Work";
import { BLOOM_NAMES } from "./blooms";
import { pressBlock, pressSans } from "./fonts";
import { INK, LEAF, PAPER, SHEET, inkStyle, inkings, printOn, textOn, underInk } from "./look";
import type { NavLink, SocialLink } from "./parts";
import styles from "./petal.module.css";

/**
 * Petal Press: a nail studio imagined as a botanical printmaking workshop,
 * where flowers become bold, wearable patterns.
 *
 * Paper, ink and leaf green are fixed. The owner's main colour is the coral
 * ink and their accent the marigold; every flower on the page is re-inked
 * from those two. See DESIGN.md.
 */

const HEX = /^#[0-9a-f]{6}$/i;

export function PetalPressSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") => sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const { primary, accent } = brandColors(business, { primary: "#f2553d", accent: "#ffb01f" });
  const storedFooter = content.brand?.footerColor;
  const footer = typeof storedFooter === "string" && HEX.test(storedFooter) ? storedFooter : INK;
  const font = brandFont(business);
  const inks = inkings(primary, accent);
  const style = {
    "--pp-paper": PAPER,
    "--pp-sheet": SHEET,
    "--pp-ink": INK,
    "--pp-leaf": LEAF,
    "--pp-primary": primary,
    "--pp-on-primary": textOn(primary),
    "--pp-accent": accent,
    "--pp-on-accent": textOn(accent),
    "--pp-hero-bloom": underInk(accent),
    "--pp-on-ink-bloom": printOn(INK, accent),
    "--pp-footer": footer,
    "--pp-on-footer": textOn(footer),
    "--pp-footer-bloom": printOn(footer, primary),
    // The shared contact form reads these.
    "--brand": INK,
    "--accent": accent,
    // The block letter is the template's voice, so "elegant" (the platform default) keeps it.
    "--pp-display": font === "elegant" ? "var(--pp-font-block)" : font === "soft" ? SOFT_FONT_STACK : "var(--pp-font-sans)",
    // About how wide a letter runs, in ems, for capping big headlines by their longest word.
    "--pp-letter": font === "elegant" ? "0.52" : "0.62",
    "--pp-tracking": font === "elegant" ? "0" : "-0.035em",
  } as React.CSSProperties;

  // ---------- Booking and contact ----------
  const book = bookingHref(business);
  const ctaLabel = text("hero", "ctaLabel", "Book now");
  const address = formatAddress(business.address);
  const phoneHref = business.phone ? telHref(business.phone) : null;
  const whatsapp = text("contact", "whatsapp");
  const socials = (["instagram", "tiktok", "facebook"] as const)
    .map((key): SocialLink => ({ key, href: text("contact", key) }))
    .filter((item) => item.href);

  // ---------- Services ----------
  const price = (service: Service) => (service.priceCents === 0 ? "Free" : formatServicePrice(service, business.currency));
  const groups = groupServices(
    categories,
    services.filter((service) => service.isVisible),
  );
  const packets: Packet[] = groups.map((group) => {
    const pictured = group.services.find((service) => service.imageUrl);
    const paid = group.services.map((service) => service.priceCents).filter((cents): cents is number => Boolean(cents));
    const count = `${group.services.length} ${group.services.length === 1 ? "service" : "services"}`;
    return {
      id: group.category?.id ?? "other",
      name: group.category?.name ?? (groups.length === 1 ? "Services" : "More services"),
      summary: paid.length ? `${count} from ${formatMoney(Math.min(...paid), business.currency)}` : count,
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
  const showMenu = shown.has("services") && packets.length > 0;

  // ---------- Story, people, work ----------
  const aboutBody = text("about", "body");
  const showAbout = shown.has("about") && Boolean(aboutBody);
  const facts = sectionItems(content, "about", "facts")
    .filter((item) => item.value)
    .map((item) => ({ value: item.value, label: item.label ?? "" }));

  const serviceName = new Map(services.filter((service) => service.isVisible).map((service) => [service.id, service.name] as const));
  const people: Maker[] = staff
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

  const work = sectionItems(content, "gallery", "images")
    .filter((item) => item.image)
    .map((item) => ({ image: item.image, caption: item.caption ?? "" }));
  const showWork = shown.has("gallery") && work.length > 0;

  const reviews = sectionItems(content, "reviews", "items")
    .filter((item) => item.quote)
    .map((item) => ({ quote: item.quote, name: item.name ?? "", source: item.source ?? "", rating: reviewRating(item) }));
  const showReviews = shown.has("reviews") && reviews.length > 0;

  const faqs = sectionItems(content, "faqs", "items")
    .filter((item) => item.question && item.answer)
    .map((item) => ({ question: item.question, answer: item.answer }));
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const visitHours = shown.has("visit") && hours.length ? hoursByDay(hours) : [];
  const showVisit = (shown.has("visit") || shown.has("contact")) && Boolean(address || visitHours.length || business.phone || business.email || showForm);
  const askHref = showVisit ? "#contact" : null;

  const nav: NavLink[] = [
    showWork ? { href: "#work", label: "Our work" } : null,
    showAbout ? { href: "#about", label: "About" } : null,
    showMenu ? { href: "#menu", label: "Prices" } : null,
    showTeam ? { href: "#team", label: "Team" } : null,
    showVisit ? { href: "#contact", label: "Visit" } : null,
  ].filter((link): link is NavLink => link !== null);

  return (
    <div id="petal-press" className={`${pressBlock.variable} ${pressSans.variable} ${styles.root} min-h-screen`} style={style}>
      <a href="#main" className="sr-only z-50 bg-[var(--pp-ink)] px-5 py-3 font-bold text-[var(--pp-sheet)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <PrintDefs names={[...BLOOM_NAMES]} />
      <Header
        name={business.name}
        logo={text("brand", "logo")}
        links={nav}
        bookHref={book}
        bookLabel={ctaLabel}
        art={
          <div style={inkStyle(inks[0])}>
            <Bloom name="anemone" />
          </div>
        }
      />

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
          />
        ) : (
          <span id="top" />
        )}

        {showWork ? <Work heading={text("gallery", "heading", "Our work")} items={work} inks={inks} instagram={shown.has("contact") ? text("contact", "instagram") : ""} /> : null}

        {showAbout ? (
          <div style={inkStyle(inks[3])}>
            <About heading={text("about", "heading", "About us")} body={aboutBody} image={text("about", "image")} name={business.name} facts={facts} sample={sample("about")} />
          </div>
        ) : null}

        {showMenu ? (
          <Packets
            heading={text("services", "heading", "Services and prices")}
            intro={text("services", "intro")}
            packets={packets}
            inks={inks}
            bookHref={book}
            bookLabel={ctaLabel}
            askHref={askHref}
          />
        ) : null}

        {showTeam ? <Makers heading={text("team", "heading", "Meet the team")} intro={text("team", "intro")} people={people} sample={demo} inks={inks} /> : null}

        {showReviews ? <Reviews heading={text("reviews", "heading", "Kind words")} reviews={reviews} sample={sample("reviews")} /> : null}

        {showFaqs ? <Questions heading={text("faqs", "heading", "Good to know")} items={faqs} askHref={askHref} /> : null}

        {shown.has("booking") ? (
          <Close
            heading={text("booking", "heading", "Ready for your next appointment?")}
            body={text("booking", "body")}
            bookHref={book}
            ctaLabel={text("booking", "ctaLabel", ctaLabel)}
            onlineBooking={business.bookingMode !== "none"}
            phone={business.phone}
            phoneHref={phoneHref}
            inking={inks[2]}
          />
        ) : null}

        {showVisit ? (
          <Visit
            heading={text("visit", "heading", "Visit us")}
            directions={shown.has("visit") ? text("visit", "directions") : ""}
            street={business.address.line1.trim()}
            address={address}
            showMap={shown.has("visit") && sectionFlag(content, "visit", "showMap")}
            hours={visitHours}
            timezone={business.timezone}
            phone={business.phone}
            phoneHref={phoneHref}
            email={business.email}
            whatsappHref={shown.has("contact") && whatsapp ? whatsappHref(whatsapp, business.address.country) : null}
            socials={shown.has("contact") ? socials : []}
            form={showForm ? { slug: business.slug, demo, heading: text("contact", "heading", "Get in touch"), intro: text("contact", "intro") } : null}
          />
        ) : null}
      </main>

      <Footer
        name={business.name}
        logo={text("brand", "footerLogo")}
        statement={text("seo", "description")}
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
