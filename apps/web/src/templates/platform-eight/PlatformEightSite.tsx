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
import { Questions } from "./Questions";
import { Reviews } from "./Reviews";
import { ServiceLines, type ServiceLine } from "./ServiceLines";
import { Team, type Person } from "./Team";
import { Visit } from "./Visit";
import { Work } from "./Work";
import { platformSign } from "./fonts";
import { ENAMEL, INK, contrast, lineColors, textOn } from "./lines";
import type { Line, NavLink, SocialLink } from "./parts";
import styles from "./platform.module.css";

/**
 * Platform Eight: a neighborhood nail studio with the clarity of a well-made
 * transit system.
 *
 * Black signs, white enamel and pale concrete, with colour doing one job:
 * telling the service categories apart. Each category is a painted line with a
 * nail-shaped marker, used the same way in the prices, the team and the
 * footer. The owner's main colour is the first line and every Book button;
 * their accent is the signal colour for arrows, today's hours and the close.
 */

const HEX = /^#[0-9a-f]{6}$/i;

/** The lowest real price in a category, "From $15", or "" when nothing has one. */
function fromPrice(services: Service[], currency: string) {
  const prices = services.map((service) => service.priceCents).filter((cents): cents is number => cents != null && cents > 0);
  return prices.length ? `From ${formatMoney(Math.min(...prices), currency)}` : "";
}

export function PlatformEightSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") => sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, { primary: "#d3231f", accent: "#ffd426" });
  const storedFooter = content.brand?.footerColor;
  const footer = typeof storedFooter === "string" && HEX.test(storedFooter) ? storedFooter : INK;
  const font = brandFont(business);
  const style = {
    "--p8-ink": INK,
    "--p8-enamel": ENAMEL,
    "--p8-concrete": "#e6e9eb",
    "--p8-main": colors.primary,
    "--p8-on-main": textOn(colors.primary),
    "--p8-signal": colors.accent,
    "--p8-on-signal": textOn(colors.accent),
    // The accent on a black sign, or white when it can't be read there.
    "--p8-signal-on-ink": contrast(colors.accent, INK) >= 4.5 ? colors.accent : ENAMEL,
    "--p8-footer": footer,
    "--p8-on-footer": textOn(footer),
    // The shared contact form reads these; its button text is always white.
    "--brand": contrast(colors.primary, ENAMEL) >= 4.5 ? colors.primary : INK,
    "--accent": "#e6e9eb",
    // Sign lettering is the template's voice, so "elegant" (the platform default) keeps it.
    "--p8-display": font === "soft" ? SOFT_FONT_STACK : font === "modern" ? 'Inter, ui-sans-serif, system-ui, "Segoe UI", sans-serif' : "var(--p8-font-sign)",
  } as React.CSSProperties;

  // ---------- Booking and contact ----------
  const book = bookingHref(business);
  const ctaLabel = text("hero", "ctaLabel", "Book now");
  // The booking page can open on one service; an outside booking link can't.
  const ownBooking = business.bookingMode === "glamsite" || demo;
  const bookService = (service: Service) =>
    business.bookingMode === "none" || !service.isBookable ? null : ownBooking ? `${book}?service=${encodeURIComponent(service.id)}` : book;
  const address = formatAddress(business.address);
  const street = business.address.line1.trim();
  const phoneHref = business.phone ? telHref(business.phone) : null;
  const whatsapp = text("contact", "whatsapp");
  const waHref = whatsapp ? whatsappHref(whatsapp, business.address.country) : null;
  const socials = (["instagram", "tiktok", "facebook"] as const)
    .map((key): SocialLink => ({ key, href: text("contact", key) }))
    .filter((item) => item.href);

  // ---------- Services ----------
  const groups = groupServices(
    categories,
    services.filter((service) => service.isVisible)
  );
  const palette = lineColors(groups.length, colors.primary);
  const lines: ServiceLine[] = groups.map((group, index) => {
    const pictured = group.services.find((service) => service.imageUrl);
    return {
      id: group.category?.id ?? "other",
      number: index + 1,
      name: group.category?.name ?? (groups.length === 1 ? "Services" : "More services"),
      color: palette[index],
      from: fromPrice(group.services, business.currency),
      photo: pictured ? { src: pictured.imageUrl, alt: pictured.name } : null,
      rows: group.services.map((service) => ({
        id: service.id,
        name: service.name,
        description: service.description,
        duration: formatDuration(service.durationMinutes),
        price: service.priceCents === 0 ? "Free" : formatServicePrice(service, business.currency),
        bookHref: bookService(service),
      })),
    };
  });
  const showServices = shown.has("services") && lines.length > 0;
  const signLines: Line[] = showServices ? lines.map(({ id, number, name, color }) => ({ id, number, name, color })) : [];

  // ---------- Story, people, work ----------
  const aboutBody = text("about", "body");
  const showAbout = shown.has("about") && Boolean(aboutBody);
  const facts = sectionItems(content, "about", "facts")
    .filter((item) => item.value)
    .map((item) => ({ value: item.value, label: item.label ?? "" }));

  const people: Person[] = staff
    .filter((person) => person.isVisible)
    .sort((a, b) => a.position - b.position)
    .map((person) => ({
      id: person.id,
      name: person.name,
      role: person.role,
      bio: person.bio,
      photo: person.photoUrl,
      lines: signLines.filter((line) => lines[line.number - 1].rows.some((row) => person.serviceIds.includes(row.id))),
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

  // ---------- Visit ----------
  const days = shown.has("visit") && hours.length ? hoursByDay(hours) : [];
  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const showVisit = (shown.has("visit") || shown.has("contact")) && Boolean(address || days.length || business.phone || business.email || showForm);
  const askHref = showVisit ? "#contact" : null;

  const nav: NavLink[] = [
    showServices ? { href: "#services", label: "Services" } : null,
    showWork ? { href: "#work", label: "Work" } : null,
    showAbout ? { href: "#about", label: "About" } : null,
    showTeam ? { href: "#team", label: "Team" } : null,
    showFaqs ? { href: "#faqs", label: "FAQs" } : null,
    showVisit ? { href: "#visit", label: "Visit" } : null,
  ].filter((link): link is NavLink => link !== null);

  return (
    <div id="platform-eight" className={`${platformSign.variable} ${styles.root} min-h-screen`} style={style}>
      <a href="#main" className="sr-only z-50 bg-[var(--p8-signal)] px-5 py-3 font-bold text-[var(--p8-on-signal)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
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
            today={showVisit && days.length ? { days, timezone: business.timezone, street, href: "#visit" } : null}
          />
        ) : (
          <span id="top" />
        )}

        {showServices ? (
          <ServiceLines
            heading={text("services", "heading", "Services and prices")}
            intro={text("services", "intro")}
            lines={lines}
            bookHref={book}
            bookLabel={ctaLabel}
            askHref={askHref}
          />
        ) : null}

        {showWork ? <Work heading={text("gallery", "heading", "Our work")} items={work} instagram={shown.has("contact") ? text("contact", "instagram") : ""} /> : null}

        {showAbout ? (
          <About heading={text("about", "heading", "About us")} body={aboutBody} image={text("about", "image")} name={business.name} facts={facts} demo={sample("about")} />
        ) : null}

        {showTeam ? <Team heading={text("team", "heading", "Meet the team")} intro={text("team", "intro")} people={people} sample={demo} /> : null}

        {showReviews ? <Reviews heading={text("reviews", "heading", "Kind words")} reviews={reviews} demo={sample("reviews")} /> : null}

        {showFaqs ? <Questions heading={text("faqs", "heading", "Good to know")} items={faqs} askHref={askHref} /> : null}

        {showVisit ? (
          <Visit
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
            form={showForm ? { slug: business.slug, demo, heading: text("contact", "heading", "Get in touch"), intro: text("contact", "intro") } : null}
          />
        ) : null}

        {shown.has("booking") ? (
          <Close
            heading={text("booking", "heading", "Ready for your next appointment?")}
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
        lines={signLines}
        links={nav}
        address={address}
        phone={business.phone}
        phoneHref={phoneHref}
        email={business.email}
        socials={shown.has("contact") ? socials : []}
        policies={[business.policiesText, business.termsText].filter(Boolean).join("\n\n")}
      />
    </div>
  );
}
