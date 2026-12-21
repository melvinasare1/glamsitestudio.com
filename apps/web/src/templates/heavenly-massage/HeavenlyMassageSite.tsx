import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { Service, SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import type { StripTreatment } from "./BookingStrip";
import { Close } from "./Close";
import { Faq } from "./Faq";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Menu, type MenuGroup } from "./Menu";
import { Reviews, type Review } from "./Reviews";
import { Story } from "./Story";
import { Treatments, type Highlight } from "./Treatments";
import { Visit } from "./Visit";
import { heavenlySans, heavenlySerif } from "./fonts";
import { CANDLE, CREAM, INK, NIGHT, STONE, contrast, grounds, isHex, textOn } from "./look";
import type { Ground, SocialLink } from "./parts";
import styles from "./hm.module.css";

/**
 * Heavenly Massage: The Evening Hour.
 *
 * The page is one appointment. It opens in late-afternoon light on the
 * owner's accent colour and darkens section by section, through clay and
 * oiled oak, to lamplight at the close. The owner's main colour is the
 * candle, the page's one saturated colour.
 */
export function HeavenlyMassageSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") =>
    sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, { primary: CANDLE, accent: STONE });
  const g = grounds(colors.accent);
  const storedFooter = content.brand?.footerColor;
  const footer = isHex(storedFooter) ? storedFooter : NIGHT;
  const onFooter = textOn(footer);
  const footerPop = contrast(colors.primary, footer) >= 3 ? colors.primary : onFooter;
  const font = brandFont(business);
  const style = {
    "--hm-ink": INK,
    "--hm-cream": CREAM,
    "--hm-day": g.day,
    "--hm-oak": g.oak,
    "--hm-night": g.night,
    "--hm-candle": colors.primary,
    "--hm-on-candle": textOn(colors.primary),
    "--hm-footer": footer,
    "--hm-on-footer": onFooter,
    "--hm-footer-pop": footerPop,
    "--hm-on-footer-pop": footerPop === colors.primary ? textOn(colors.primary) : footer,
    // Instrument Serif is the template's voice, so "elegant" (the platform
    // default) keeps it; "modern" sets headings in Figtree, "soft" in the rounded face.
    "--hm-display": font === "elegant" ? "var(--hm-font-serif)" : font === "soft" ? SOFT_FONT_STACK : "var(--hm-font-sans)",
    "--hm-display-weight": font === "elegant" ? "400" : "600",
    "--hm-display-tracking": font === "elegant" ? "-0.01em" : "-0.035em",
    // The shared contact form reads these.
    "--brand": colors.primary,
    "--accent": colors.accent,
  } as React.CSSProperties;

  // Each section falls from the ground above it to its own.
  const step = (from: string, to: string): Ground => ({ from, to, on: textOn(to) });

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
  const days = hoursByDay(hours);

  // ---------- Treatments ----------
  const price = (service: Service) => (service.priceCents === 0 ? "Free" : formatServicePrice(service, business.currency));
  const visible = services.filter((service) => service.isVisible);
  const groups = groupServices(categories, visible).filter((group) => group.services.length);
  const menu: MenuGroup[] = groups.map((group) => ({
    id: group.category?.id ?? "other",
    name: group.category?.name ?? "More treatments",
    rows: group.services.map((service) => ({
      id: service.id,
      name: service.name,
      description: service.description,
      duration: formatDuration(service.durationMinutes),
      price: price(service),
      bookable: service.isBookable,
    })),
  }));
  const showMenu = shown.has("services") && menu.length > 0;

  // The hero strip: the first bookable treatment of each category, then the next ones, up to four.
  const bookable = groups.map((group) => group.services.filter((service) => service.isBookable));
  const firsts = bookable.map((list) => list[0]).filter(Boolean);
  const others = bookable.flatMap((list) => list.slice(1));
  const strip: StripTreatment[] = (shown.has("services") ? [...firsts, ...others] : []).slice(0, 4).map((service) => ({
    id: service.id,
    name: service.name,
    duration: formatDuration(service.durationMinutes),
    price: price(service),
  }));

  // Featured treatments: the owner's own highlights, else the first photographed treatment of each category.
  const groupFor = (title: string) => menu.find((group) => group.name.toLowerCase() === title.toLowerCase());
  const serviceFor = (title: string) => visible.find((service) => service.name.toLowerCase() === title.toLowerCase());
  let highlights: Highlight[] = sectionItems(content, "services", "highlights")
    .filter((item) => item.image && item.title)
    .map((item, index) => {
      const group = groupFor(item.title);
      const service = serviceFor(item.title);
      return {
        id: `highlight-${index}`,
        name: item.title,
        image: item.image,
        // The menu already carries each description, so a featured row
        // repeats it only when the menu is hidden.
        note: service
          ? showMenu ? "" : service.description
          : group
            ? `${group.rows.length} ${group.rows.length === 1 ? "treatment" : "treatments"}`
            : "",
        href: service && showMenu ? `#treatment-${service.id}` : group && showMenu ? `#menu-${group.id}` : showMenu ? "#menu" : book,
      };
    });
  if (!highlights.length) {
    highlights = groups
      .map((group) => {
        const service = group.services.find((item) => item.imageUrl);
        if (!service) return null;
        return {
          id: service.id,
          name: service.name,
          image: service.imageUrl,
          note: showMenu ? "" : service.description,
          href: showMenu ? `#treatment-${service.id}` : book,
        };
      })
      .filter((item): item is Highlight => item !== null)
      .slice(0, 4);
  }
  const showHighlights = shown.has("services") && highlights.length > 0;

  // ---------- Story, words, questions ----------
  const aboutBody = text("about", "body");
  const showAbout = shown.has("about") && Boolean(aboutBody);
  const facts = sectionItems(content, "about", "facts")
    .filter((item) => item.value)
    .map((item) => ({ value: item.value, label: item.label ?? "" }))
    .slice(0, 4);

  const reviews: Review[] = sectionItems(content, "reviews", "items")
    .filter((item) => item.quote)
    .map((item) => ({ quote: item.quote, name: item.name ?? "", source: item.source ?? "", rating: reviewRating(item) }));
  const showReviews = shown.has("reviews") && reviews.length > 0;

  const faqs = sectionItems(content, "faqs", "items")
    .filter((item) => item.question && item.answer)
    .map((item) => ({ question: item.question, answer: item.answer }));
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const showVisit = shown.has("visit") && Boolean(address || hours.length);
  const channels = [
    business.phone && phoneHref ? { label: "Call", value: business.phone, href: phoneHref } : null,
    business.email ? { label: "Email", value: business.email, href: `mailto:${business.email}` } : null,
    waHref ? { label: "WhatsApp", value: "Send a message", href: waHref } : null,
  ].filter((item): item is { label: string; value: string; href: string } => item !== null);
  const showForm = sectionFlag(content, "contact", "showForm");
  const showContact = shown.has("contact") && (showForm || channels.length > 0 || socials.length > 0);
  const showClose = shown.has("booking");

  // ---------- Navigation ----------
  const nav = [
    showHighlights ? { href: "#treatments", label: "Treatments" } : showMenu ? { href: "#menu", label: "Treatments" } : null,
    showMenu && showHighlights ? { href: "#menu", label: "Prices" } : null,
    showAbout ? { href: "#about", label: "Our story" } : null,
    showVisit ? { href: "#visit", label: "Visit" } : null,
    showContact ? { href: "#contact", label: "Contact" } : null,
  ].filter((link): link is { href: string; label: string } => link !== null);

  // ---------- The hour, section by section ----------
  // Day: hero, featured treatments, prices. Late afternoon: the story.
  // Dusk: what clients say. Evening: questions, the visit. Lamplight: the close.
  const order: { key: string; to: string }[] = [
    { key: "hero", to: g.day },
    showHighlights ? { key: "treatments", to: g.linen } : null,
    showMenu ? { key: "menu", to: g.sand } : null,
    showAbout ? { key: "about", to: g.clay } : null,
    showReviews ? { key: "reviews", to: g.oak } : null,
    showFaqs ? { key: "faqs", to: g.umber } : null,
    showVisit || showContact ? { key: "visit", to: g.umber } : null,
    showClose ? { key: "close", to: g.night } : null,
  ].filter((item): item is { key: string; to: string } => item !== null);
  const ground = (key: string): Ground => {
    const index = order.findIndex((item) => item.key === key);
    const to = order[index]?.to ?? g.day;
    // Light to dark is a clean step: a fog of beige into oak reads as dirt.
    const from = order[index - 1]?.to ?? to;
    return step(textOn(from) === textOn(to) ? from : to, to);
  };

  return (
    <div id="heavenly" className={`${heavenlySerif.variable} ${heavenlySans.variable} ${styles.root} min-h-screen`} style={style}>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-[var(--hm-ink)] px-5 py-3 text-[var(--hm-cream)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header name={business.name} logo={text("brand", "logo")} links={nav} bookHref={book} bookLabel={ctaLabel} />

      <main id="main">
        {shown.has("hero") ? (
          <Hero
            ground={ground("hero")}
            headline={text("hero", "headline", business.name)}
            subheadline={text("hero", "subheadline")}
            image={text("hero", "image")}
            mobileImage={text("hero", "mobileImage")}
            treatments={strip}
            bookHref={book}
            bookLabel={ctaLabel}
            menuHref={showMenu ? "#menu" : null}
            days={shown.has("visit") && hours.length ? days : []}
            timezone={business.timezone}
          />
        ) : (
          <span id="top" />
        )}

        {showHighlights ? <Treatments ground={ground("treatments")} heading="Treatments" items={highlights} /> : null}

        {showMenu ? (
          <Menu
            ground={ground("menu")}
            heading={text("services", "heading", "Treatment menu")}
            intro={text("services", "intro")}
            groups={menu}
            bookHref={book}
          />
        ) : null}

        {showAbout ? (
          <Story
            ground={ground("about")}
            heading={text("about", "heading", "Our story")}
            body={aboutBody}
            image={text("about", "image")}
            facts={facts}
            sample={sample("about")}
          />
        ) : null}

        {showReviews ? <Reviews ground={ground("reviews")} heading={text("reviews", "heading", "Kind words")} reviews={reviews} demo={sample("reviews")} /> : null}

        {showFaqs ? (
          <Faq ground={ground("faqs")} heading={text("faqs", "heading", "Good to know")} items={faqs} askHref={showContact ? "#contact" : null} />
        ) : null}

        {showVisit || showContact ? (
          <Visit
            ground={ground("visit")}
            name={business.name}
            visit={
              showVisit
                ? {
                    heading: text("visit", "heading", "Visit us"),
                    street: business.address.line1.trim(),
                    address,
                    directions: text("visit", "directions"),
                    showMap: sectionFlag(content, "visit", "showMap"),
                    days: hours.length ? days : [],
                    timezone: business.timezone,
                  }
                : null
            }
            contact={
              showContact
                ? {
                    heading: text("contact", "heading", "Get in touch"),
                    intro: text("contact", "intro"),
                    channels,
                    socials,
                    form: showForm ? { slug: business.slug, demo } : null,
                  }
                : null
            }
          />
        ) : null}

        {showClose ? (
          <Close
            ground={ground("close")}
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
        tagline={text("hero", "tagline")}
        statement={text("seo", "description") || text("hero", "subheadline")}
        links={nav}
        address={address}
        phone={business.phone}
        phoneHref={phoneHref}
        email={business.email}
        socials={shown.has("contact") ? socials : []}
        bookHref={book}
        bookLabel={ctaLabel}
      />
    </div>
  );
}
