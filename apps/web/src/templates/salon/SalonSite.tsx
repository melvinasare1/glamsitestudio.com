import { sitePath } from "@glamsite/shared/domain";
import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { Service, SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont, opensInNewTab } from "../shared";
import { salonHeading, salonSans, salonSerif } from "./fonts";
import { Close, Footer, Header } from "./Frame";
import { Gallery } from "./Gallery";
import { Hero } from "./Hero";
import { INK, IVORY, TERRACOTTA, contrast, palette } from "./look";
import type { NavLink, SocialLink } from "./parts";
import { PriceList, type PriceGroup } from "./PriceList";
import { Reviews } from "./Reviews";
import styles from "./salon.module.css";
import { ShopSection } from "./ShopSection";
import { About, Team } from "./Story";
import { Questions, Visit } from "./Visit";

/**
 * Salon (hair, nails, lash and brow, makeup): "The House Plan". The page is
 * the floor plan of a neighbourhood beauty house. Sections are adjoining
 * rooms that share thin ink walls, photos fill whole rooms, and the one
 * terracotta block is the front door, which always means "book".
 *
 * Three colours: the owner's main colour is the ink, their accent the
 * terracotta, and the ivory is fixed. See DESIGN.md.
 */
export function SalonSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  const { business, categories, services, staff, hours, products } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") => sectionText(content, key, field, fallback);
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));

  // ---------- Look ----------
  const colors = brandColors(business, { primary: INK, accent: TERRACOTTA });
  const { ink, band, onBand, door, onDoor, frontDoorway, closeDoorway } = palette(colors.primary, colors.accent);
  const font = brandFont(business);
  const style = {
    "--sl-header": "4.5rem",
    "--sl-cream": IVORY,
    "--sl-ink": ink,
    "--sl-muted": `color-mix(in srgb, ${ink} 74%, ${IVORY})`,
    "--sl-line": `color-mix(in srgb, ${ink} 20%, ${IVORY})`,
    "--sl-accent-soft": `color-mix(in srgb, ${ink} 6%, ${IVORY})`,
    "--sl-dark": band,
    "--sl-dark-ink": onBand,
    "--sl-band-line": `color-mix(in srgb, ${onBand} 32%, ${band})`,
    "--sl-band-muted": `color-mix(in srgb, ${onBand} 82%, ${band})`,
    "--sl-door": door,
    "--sl-on-door": onDoor,
    "--sl-doorway": frontDoorway,
    "--sl-close-doorway": closeDoorway,
    "--sl-heading": font === "elegant" ? "var(--sl-font-serif)" : font === "soft" ? SOFT_FONT_STACK : "var(--sl-font-heading)",
    // The shared contact form reads these; its button text is always white.
    "--brand": contrast(ink, "#ffffff") >= 4.5 ? ink : INK,
    "--accent": `color-mix(in srgb, ${ink} 8%, ${IVORY})`,
  } as React.CSSProperties;

  // ---------- Booking and contact ----------
  const book = bookingHref(business);
  const ctaLabel = text("hero", "ctaLabel", "Book now");
  // Our own booking page can open on one service; an outside booking link can't.
  const ownBooking = business.bookingMode === "glamsite" || demo;
  const bookService = (service: Service) =>
    book === "#contact" || !service.isBookable ? null : ownBooking ? `${book}?service=${encodeURIComponent(service.id)}` : book;
  const address = formatAddress(business.address);
  const phoneHref = business.phone ? telHref(business.phone) : null;
  const whatsapp = text("contact", "whatsapp");
  const socials = (["instagram", "tiktok", "facebook"] as const)
    .map((key): SocialLink => ({ key, href: text("contact", key) }))
    .filter((item) => item.href);
  const showContact = shown.has("contact");
  const days = shown.has("visit") && hours.length ? hoursByDay(hours) : [];
  const visitAddress = shown.has("visit") ? address : "";
  const showVisit = showContact || Boolean(days.length || visitAddress);

  // ---------- Services ----------
  const groups = groupServices(categories, services).filter((group) => group.services.length);
  const priceGroups: PriceGroup[] = groups.map((group) => ({
    id: group.category?.id ?? "other",
    name: group.category?.name ?? "Other",
    rows: group.services.map((service) => {
      const href = bookService(service);
      return {
        id: service.id,
        name: service.name,
        description: service.description,
        duration: formatDuration(service.durationMinutes),
        price: formatServicePrice(service, business.currency),
        href,
        external: href !== null && opensInNewTab(href),
      };
    }),
  }));
  const showPrices = shown.has("services") && priceGroups.length > 0;

  // ---------- Everything else ----------
  const aboutBody = text("about", "body");
  const aboutImage = text("about", "image");
  const facts = sectionItems(content, "about", "facts")
    .filter((item) => item.value)
    .map((item) => ({ value: item.value, label: item.label ?? "" }));
  const showAbout = shown.has("about") && Boolean(aboutBody || aboutImage);
  const showShop = shown.has("shop") && products.length > 0;
  const showTeam = shown.has("team") && staff.length > 0;
  const work = sectionItems(content, "gallery", "images")
    .filter((item) => item.image)
    .map((item) => ({ image: item.image, caption: item.caption ?? "" }));
  const showGallery = shown.has("gallery") && work.length > 0;
  const reviews = sectionItems(content, "reviews", "items")
    .filter((item) => item.quote)
    .map((item) => ({ quote: item.quote, name: item.name ?? "", source: item.source ?? "", rating: reviewRating(item) }));
  const showReviews = shown.has("reviews") && reviews.length > 0;
  const faqs = sectionItems(content, "faqs", "items")
    .filter((item) => item.question)
    .map((item) => ({ question: item.question, answer: item.answer ?? "" }));
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const nav = [
    showAbout && { href: "#about", label: "About" },
    showPrices && { href: "#prices", label: "Prices" },
    showShop && { href: "#shop", label: "Shop" },
    showTeam && { href: "#team", label: "Team" },
    showGallery && { href: "#gallery", label: "Gallery" },
    showVisit && { href: "#contact", label: "Contact" },
  ].filter((link): link is NavLink => Boolean(link));

  return (
    <div
      id="top"
      style={style}
      className={`${salonHeading.variable} ${salonSerif.variable} ${salonSans.variable} ${styles.root} min-h-screen font-[family-name:var(--sl-font-sans)] text-base leading-normal`}
    >
      <a
        href="#main"
        className="sr-only z-50 bg-[var(--sl-ink)] px-5 py-3 font-semibold text-[var(--sl-cream)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header name={business.name} logo={text("brand", "logo")} links={nav} bookHref={book} bookLabel={ctaLabel} />

      <main id="main" className="mx-auto max-w-[1760px] min-[1761px]:border-x min-[1761px]:border-[var(--sl-ink)]">
        {shown.has("hero") ? (
          <Hero
            tagline={text("hero", "tagline")}
            headline={text("hero", "headline", business.name)}
            subheadline={text("hero", "subheadline")}
            image={text("hero", "image")}
            mobileImage={text("hero", "mobileImage")}
            bookHref={book}
            ctaLabel={ctaLabel}
            hours={days}
            timezone={business.timezone}
            street={shown.has("visit") ? business.address.line1.trim() : ""}
            city={shown.has("visit") ? [business.address.city, business.address.postcode].filter(Boolean).join(" ") : ""}
            visitHref={showVisit ? "#contact" : null}
            categories={
              showPrices && priceGroups.length > 1 && priceGroups.length <= 8
                ? priceGroups.map((group) => ({ href: `#prices-${group.id}`, label: group.name }))
                : showPrices
                  ? [{ href: "#prices", label: text("services", "heading", "Services and prices") }]
                  : []
            }
          />
        ) : null}

        {showAbout ? (
          <About
            heading={text("about", "heading", "About us")}
            body={aboutBody}
            image={aboutImage}
            facts={facts}
            pricesHref={showPrices ? "#prices" : null}
            sample={facts.length > 0 && sample("about")}
          />
        ) : null}

        {showPrices ? (
          <PriceList heading={text("services", "heading", "Services and prices")} intro={text("services", "intro")} groups={priceGroups} />
        ) : null}

        {showShop ? (
          <ShopSection
            heading={text("shop", "heading", "Shop")}
            intro={text("shop", "intro")}
            products={products}
            currency={business.currency}
            businessSlug={business.slug}
            checkoutHref={sitePath(business.slug, "/shop/checkout")}
            demo={demo}
          />
        ) : null}

        {showTeam ? <Team heading={text("team", "heading", "Meet the team")} intro={text("team", "intro")} people={staff} sample={demo} /> : null}

        {showGallery ? <Gallery heading={text("gallery", "heading", "Our work")} items={work} sample={demo} /> : null}

        {showReviews ? <Reviews heading={text("reviews", "heading", "What clients say")} reviews={reviews} sample={sample("reviews")} /> : null}

        {showFaqs ? <Questions heading={text("faqs", "heading", "Good to know")} items={faqs} /> : null}

        {showVisit ? (
          <Visit
            heading={text("visit", "heading", "Visit us")}
            address={visitAddress}
            directions={text("visit", "directions")}
            hours={days}
            timezone={business.timezone}
            showMap={sectionFlag(content, "visit", "showMap")}
            name={business.name}
            contact={
              showContact
                ? {
                    heading: text("contact", "heading", "Get in touch"),
                    intro: text("contact", "intro"),
                    phone: business.phone,
                    phoneHref,
                    email: business.email,
                    whatsappHref: whatsapp ? whatsappHref(whatsapp, business.address.country) : null,
                    socials,
                    form: sectionFlag(content, "contact", "showForm") ? { slug: business.slug, demo } : null,
                  }
                : null
            }
          />
        ) : null}

        {shown.has("booking") ? (
          <Close
            heading={text("booking", "heading", "Ready for your next appointment?")}
            body={text("booking", "body")}
            bookHref={book}
            ctaLabel={text("booking", "ctaLabel", ctaLabel)}
          />
        ) : null}
      </main>

      <Footer
        // With online booking off, Book goes to #contact; if that section is hidden too, the footer answers it.
        id={showVisit ? undefined : "contact"}
        name={business.name}
        logo={text("brand", "footerLogo") || text("brand", "logo")}
        links={nav}
        socials={socials}
        address={address}
        phone={business.phone}
        phoneHref={phoneHref}
        email={business.email}
        policies={[business.policiesText, business.termsText].filter(Boolean).join("\n\n")}
      />
    </div>
  );
}
