import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import { About } from "./About";
import { Answers } from "./Answers";
import { Close } from "./Close";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Menu, type MenuSheet } from "./Menu";
import { Reviews } from "./Reviews";
import { Studies } from "./Studies";
import { Team, type Person } from "./Team";
import { Visit } from "./Visit";
import { studyDisplay, studySans } from "./fonts";
import type { NavLink, SocialLink } from "./parts";
import { INK, mix, pigment, textOn } from "./pigment";
import styles from "./study.module.css";

/**
 * Color Study: a colorist's working mixing bench as a one-page site.
 *
 * Four pigments run the page: the owner's accent and main colors, plus a
 * fixed developer pink and lime. They are laid over each other and over the
 * photos as translucent sheets, so the overlaps are always a real mix of the
 * two, whatever colors the owner picks.
 */

const BENCH = "#f8faf8";
const PINK = "#ff7fa8";
const LIME = "#dcec52";
const HEX = /^#[0-9a-f]{6}$/i;

export function ColorStudySite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") => sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const { primary: main, accent } = brandColors(business, { primary: "#0b6a57", accent: "#c8b6fa" });
  const storedFooter = content.brand?.footerColor;
  const footer = typeof storedFooter === "string" && HEX.test(storedFooter) ? storedFooter : INK;
  const font = brandFont(business);
  const pigments = [accent, LIME, main, PINK].map(pigment);
  const colors = { accent, main, lime: LIME, pink: PINK };
  const style = {
    "--cs-bench": BENCH,
    "--cs-ink": INK,
    "--cs-lime": LIME,
    "--cs-accent": accent,
    "--cs-on-accent": textOn(accent),
    "--cs-main": main,
    "--cs-on-main": textOn(main),
    "--cs-footer": footer,
    "--cs-on-footer": textOn(footer),
    // The shared contact form reads these.
    "--brand": INK,
    "--accent": accent,
    // Syne is the template's voice, so "elegant" (the platform default) keeps
    // it; "modern" sets headings in Instrument Sans, "soft" in the rounded face.
    "--cs-display": font === "elegant" ? "var(--cs-font-display)" : font === "soft" ? SOFT_FONT_STACK : "var(--cs-font-sans)",
    "--cs-display-weight": font === "elegant" ? "750" : "700",
    "--cs-display-tracking": "-0.03em",
  } as React.CSSProperties;

  // ---------- Booking and contact ----------
  const book = bookingHref(business);
  // Our own booking page can open on a service or a person; an outside link can't.
  const ownBooking = book.startsWith("/");
  const bookWith = (key: "service" | "staff", id: string) => (ownBooking ? `${book}?${key}=${encodeURIComponent(id)}` : null);
  const onlineBooking = business.bookingMode !== "none";
  const ctaLabel = text("hero", "ctaLabel", "Book now");
  const address = formatAddress(business.address);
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
  const sheets: MenuSheet[] = groups.map((group) => {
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
        price: service.priceCents === 0 ? "Free" : formatServicePrice(service, business.currency),
        bookHref: service.isBookable ? bookWith("service", service.id) : null,
      })),
    };
  });
  const showMenu = shown.has("services") && sheets.length > 0;

  // ---------- Story, people, work ----------
  const aboutBody = text("about", "body");
  const showAbout = shown.has("about") && Boolean(aboutBody);
  const facts = sectionItems(content, "about", "facts")
    .filter((item) => item.value)
    .map((item) => ({ value: item.value, label: item.label ?? "" }));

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
      bookHref: person.isBookable ? bookWith("staff", person.id) : null,
    }));
  const showTeam = shown.has("team") && people.length > 0;

  const work = sectionItems(content, "gallery", "images")
    .filter((item) => item.image)
    .map((item) => ({ image: item.image, caption: item.caption ?? "" }));
  const showGallery = shown.has("gallery") && work.length > 0;

  const reviews = sectionItems(content, "reviews", "items")
    .filter((item) => item.quote)
    .map((item) => ({ quote: item.quote, name: item.name ?? "", source: item.source ?? "", rating: reviewRating(item) }));
  const showReviews = shown.has("reviews") && reviews.length > 0;

  const faqs = sectionItems(content, "faqs", "items")
    .filter((item) => item.question && item.answer)
    .map((item) => ({ question: item.question, answer: item.answer }));
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const days = shown.has("visit") && hours.length ? hoursByDay(hours) : [];
  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const showVisit = (shown.has("visit") || shown.has("contact")) && Boolean(address || days.length || business.phone || business.email || showForm);
  const askHref = showVisit ? "#contact" : null;

  const nav: NavLink[] = [
    showGallery ? { href: "#work", label: "Work" } : null,
    showMenu ? { href: "#menu", label: "Services" } : null,
    showAbout ? { href: "#about", label: "About" } : null,
    showTeam ? { href: "#team", label: "Team" } : null,
    showFaqs ? { href: "#faqs", label: "Questions" } : null,
    showVisit ? { href: "#contact", label: "Visit" } : null,
  ].filter((link): link is NavLink => link !== null);

  return (
    <div id="color-study" className={`${studyDisplay.variable} ${studySans.variable} ${styles.root} min-h-screen`} style={style}>
      <a href="#main" className="sr-only z-50 bg-[var(--cs-ink)] px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Header name={business.name} logo={text("brand", "logo")} links={nav} pigments={pigments} accent={accent} bookHref={book} bookLabel={ctaLabel} />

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
            colors={colors}
          />
        ) : (
          <span id="top" />
        )}

        {showGallery ? <Studies heading={text("gallery", "heading", "Recent color")} items={work} instagram={text("contact", "instagram")} pigments={pigments} /> : null}

        {showMenu ? (
          <div className={showGallery ? "" : "pt-20 lg:pt-32"}>
            <Menu
              heading={text("services", "heading", "Services and prices")}
              intro={text("services", "intro")}
              sheets={sheets}
              pigments={pigments}
              bookHref={book}
              bookLabel={ctaLabel}
              askHref={askHref}
            />
          </div>
        ) : null}

        {showAbout ? (
          <About heading={text("about", "heading", "How we work")} body={aboutBody} image={text("about", "image")} name={business.name} facts={facts} sample={sample("about")} pink={PINK} />
        ) : null}

        {showTeam ? <Team heading={text("team", "heading", "Who you'll see")} intro={text("team", "intro")} people={people} sample={demo} pigments={pigments} /> : null}

        {showFaqs ? <Answers heading={text("faqs", "heading", "Good to know")} items={faqs} askHref={askHref} /> : null}

        {showReviews ? <Reviews heading={text("reviews", "heading", "Kind words")} reviews={reviews} sample={sample("reviews")} pigments={pigments} /> : null}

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
          <Close
            heading={text("booking", "heading", "Ready for your next color?")}
            body={text("booking", "body")}
            bookHref={book}
            ctaLabel={text("booking", "ctaLabel", ctaLabel)}
            onlineBooking={onlineBooking}
            phone={business.phone}
            phoneHref={phoneHref}
            whatsappHref={waHref}
            colors={colors}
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
        bookHref={book}
        bookLabel={ctaLabel}
        policies={[business.policiesText, business.termsText].filter(Boolean).join("\n\n")}
        ground={footer}
        strip={[accent, mix(accent, LIME), LIME, mix(LIME, main), main, mix(main, PINK), PINK, mix(PINK, accent), accent]}
      />
    </div>
  );
}
