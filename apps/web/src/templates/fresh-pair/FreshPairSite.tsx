import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import { Close } from "./Close";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Lineup } from "./Lineup";
import { Questions } from "./Questions";
import { Reviews } from "./Reviews";
import { Services, type Group } from "./Services";
import { Story } from "./Story";
import { Team, type Person } from "./Team";
import { Visit } from "./Visit";
import { INK, WHITE, textOn } from "./colorway";
import { freshPairMold, freshPairSans } from "./fonts";
import type { NavLink, SocialLink } from "./parts";
import styles from "./freshpair.module.css";

/**
 * Fresh Pair: a custom sneaker design studio translated into a nail salon,
 * where each set feels like its own colorway.
 *
 * The page is assembled, not decorated: curved panels are laid over photos
 * and stitched down, sections sit on a midsole and a gum outsole, and three
 * panel colors (vamp, heel, collar) run through everything. The owner's two
 * colors and two fixed ones fill those panels in four combinations; the
 * swatches in the opening switch between them.
 */

const ICE = "#bfe3ea";
const GUM = "#c98b4b";
const HEX = /^#[0-9a-f]{6}$/i;

/** Our own booking pages understand ?service=; partner links and "#contact" are left alone. */
function bookService(bookHref: string, serviceId: string) {
  return /^\/.*\/book$|^\/book$/.test(bookHref) || /^https?:\/\/[^/]+\/book$/.test(bookHref) ? `${bookHref}?service=${encodeURIComponent(serviceId)}` : bookHref;
}

export function FreshPairSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") => sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, { primary: "#ff5a1f", accent: "#007a4d" });
  const storedFooter = content.brand?.footerColor;
  const footer = typeof storedFooter === "string" && HEX.test(storedFooter) ? storedFooter : INK;
  const font = brandFont(business);
  // Vamp, heel, collar: what each swatch in the opening puts on each panel.
  const ways = [
    [colors.primary, colors.accent, ICE],
    [colors.accent, ICE, colors.primary],
    [ICE, colors.primary, colors.accent],
    [INK, colors.primary, ICE],
  ];
  const wayVars = Object.fromEntries(
    ways.flatMap((way, index) =>
      way.flatMap((color, part) => [
        [`--w${index + 1}-${part + 1}`, color],
        [`--w${index + 1}-on${part + 1}`, textOn(color)],
      ])
    )
  );
  const style = {
    ...wayVars,
    "--ink": INK,
    "--white": WHITE,
    "--gum": GUM,
    "--footer": footer,
    "--on-footer": textOn(footer),
    // The shared contact form reads these.
    "--brand": INK,
    "--accent": WHITE,
    // The molded face is the template's voice, so "elegant" (the platform
    // default) keeps it; "modern" uses heavy Onest, "soft" the rounded stack.
    "--mold": font === "elegant" ? "var(--fp-font-mold)" : font === "soft" ? SOFT_FONT_STACK : "var(--fp-font-sans)",
    "--mold-weight": font === "elegant" ? "700" : "800",
  } as React.CSSProperties;

  // ---------- Booking and contact ----------
  const ctaLabel = text("hero", "ctaLabel", "Book now");
  const address = formatAddress(business.address);
  const phoneHref = business.phone ? telHref(business.phone) : null;
  const whatsapp = shown.has("contact") && text("contact", "whatsapp") ? whatsappHref(text("contact", "whatsapp"), business.address.country) : null;
  const socials = shown.has("contact")
    ? (["instagram", "tiktok", "facebook"] as const).map((key): SocialLink => ({ key, href: text("contact", key) })).filter((item) => item.href)
    : [];
  const days = shown.has("visit") && hours.length ? hoursByDay(hours) : [];
  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const showVisit = (shown.has("visit") || shown.has("contact")) && Boolean(address || days.length || business.phone || business.email || showForm || whatsapp || socials.length);
  const askHref = showVisit ? "#contact" : null;
  // Without online booking the Book buttons go to the contact section; if that's hidden too, to the phone or email.
  const bookTarget = bookingHref(business);
  const book = bookTarget === "#contact" && !showVisit ? phoneHref ?? (business.email ? `mailto:${business.email}` : "#top") : bookTarget;

  // ---------- Services ----------
  const visibleStaff = staff.filter((person) => person.isVisible).sort((a, b) => a.position - b.position);
  const groups: Group[] = groupServices(
    categories,
    services.filter((service) => service.isVisible)
  ).map((group, _, all) => ({
    id: group.category?.id ?? "other",
    name: group.category?.name ?? (all.length === 1 ? "Services" : "More services"),
    rows: group.services.map((service) => ({
      id: service.id,
      name: service.name,
      description: service.description,
      duration: formatDuration(service.durationMinutes),
      price: service.priceCents === 0 ? "Free" : formatServicePrice(service, business.currency),
      image: service.imageUrl,
      people: visibleStaff
        .filter((person) => person.serviceIds.includes(service.id))
        .map((person) => person.name.trim().split(/\s+/)[0])
        .join(", "),
      href: bookService(book, service.id),
      bookable: service.isBookable,
    })),
  }));
  const showServices = shown.has("services") && groups.length > 0;

  // ---------- Story, people, work ----------
  const aboutBody = text("about", "body");
  const showAbout = shown.has("about") && Boolean(aboutBody);
  const facts = sectionItems(content, "about", "facts")
    .filter((item) => item.value)
    .map((item) => ({ value: item.value, label: item.label ?? "" }));

  const serviceName = new Map(services.filter((service) => service.isVisible).map((service) => [service.id, service.name] as const));
  const people: Person[] = visibleStaff.map((person) => ({
    id: person.id,
    name: person.name,
    role: person.role,
    bio: person.bio,
    photo: person.photoUrl,
    does: person.serviceIds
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

  const nav: NavLink[] = [
    showWork ? { href: "#work", label: "Work" } : null,
    showServices ? { href: "#services", label: "Services" } : null,
    showAbout ? { href: "#about", label: "Studio" } : null,
    showTeam ? { href: "#team", label: "Team" } : null,
    showVisit ? { href: "#contact", label: "Visit" } : null,
  ].filter((link): link is NavLink => link !== null);

  return (
    <div id="fresh-pair" className={`${freshPairMold.variable} ${freshPairSans.variable} ${styles.root} min-h-screen`} style={style}>
      <a href="#main" className="sr-only z-50 rounded-lg bg-[var(--ink)] px-5 py-3 font-bold text-[var(--white)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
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
            ways={ways.map(([vamp, heel]) => [vamp, heel])}
            days={days}
            timezone={business.timezone}
            street={business.address.line1.trim()}
            visitHref={askHref}
          />
        ) : (
          <span id="top" />
        )}
        {showWork ? <Lineup heading={text("gallery", "heading", "Our work")} items={work} instagram={shown.has("contact") ? text("contact", "instagram") : ""} /> : null}
        {showServices ? (
          <Services heading={text("services", "heading", "Services & prices")} intro={text("services", "intro")} groups={groups} bookLabel={ctaLabel} askHref={askHref} />
        ) : null}
        {showAbout ? <Story heading={text("about", "heading", "About the studio")} body={aboutBody} image={text("about", "image")} facts={facts} sample={sample("about")} /> : null}
        {showTeam ? <Team heading={text("team", "heading", "Meet the team")} intro={text("team", "intro")} people={people} sample={demo} /> : null}
        {showReviews ? <Reviews heading={text("reviews", "heading", "Kind words")} reviews={reviews} sample={sample("reviews")} /> : null}
        {showFaqs ? <Questions heading={text("faqs", "heading", "Good to know")} items={faqs} askHref={askHref} /> : null}
        {showVisit ? (
          <Visit
            heading={text("visit", "heading", "Visit us")}
            directions={shown.has("visit") ? text("visit", "directions") : ""}
            address={address}
            showMap={shown.has("visit") && sectionFlag(content, "visit", "showMap")}
            hours={days}
            timezone={business.timezone}
            phone={business.phone}
            phoneHref={phoneHref}
            email={business.email}
            whatsappHref={whatsapp}
            socials={socials}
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
        statement={text("seo", "description")}
        links={nav}
        address={address}
        phone={business.phone}
        phoneHref={phoneHref}
        email={business.email}
        socials={socials}
        policies={[business.policiesText, business.termsText].filter(Boolean).join("\n\n")}
      />
    </div>
  );
}
