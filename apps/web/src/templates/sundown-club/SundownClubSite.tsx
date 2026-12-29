import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { Service, SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont } from "../shared";
import { Club } from "./Club";
import { ClubMenu, type Board } from "./ClubMenu";
import { Crew, type Person } from "./Crew";
import { FindUs } from "./FindUs";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero, type DirectoryItem } from "./Hero";
import { TodayLine } from "./Hours";
import { Notes } from "./Notes";
import { Postcards } from "./Postcards";
import { Rules } from "./Rules";
import { Sundown } from "./Sundown";
import { sundownSans, sundownScript, sundownSign } from "./fonts";
import type { NavLink, SocialLink } from "./parts";
import styles from "./sundown.module.css";

/**
 * Sundown Club: a cheerful nail studio with the visual charm of a 1960s Palm
 * Springs swim club.
 *
 * The page is built from full-width bands of colour: sun yellow (the owner's
 * accent) for the resort sign and the guest postcards, pool blue (the owner's
 * main colour) laid as tiles under the club menu, persimmon for the sundown,
 * and deep navy for type, outlines and the night-time footer, all on a
 * sun-bleached white. Three shapes repeat: the striped cabana awning, the
 * square pool tile and the sun disc.
 */

const NAVY = "#14254a";
const CHALK = "#fffaf0";
const PERSIMMON = "#ee5a2f";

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

/** Navy or white, whichever reads better on `ground`. */
function textOn(ground: string) {
  return contrast(NAVY, ground) >= contrast(CHALK, ground) ? NAVY : CHALK;
}

const HEX = /^#[0-9a-f]{6}$/i;

/** "Marisol", "Marisol & Dee", "Marisol, Dee & Kim", "Marisol, Dee & 3 more". */
function firstNames(names: string[]) {
  const first = names.map((name) => name.trim().split(/\s+/)[0]).filter(Boolean);
  if (first.length <= 2) return first.join(" & ");
  if (first.length === 3) return `${first[0]}, ${first[1]} & ${first[2]}`;
  return `${first[0]}, ${first[1]} & ${first.length - 2} more`;
}

export function SundownClubSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") => sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, { primary: "#2fa9d6", accent: "#ffc93c" });
  const storedFooter = content.brand?.footerColor;
  const footer = typeof storedFooter === "string" && HEX.test(storedFooter) ? storedFooter : NAVY;
  const font = brandFont(business);
  const style = {
    "--sc-navy": NAVY,
    "--sc-chalk": CHALK,
    "--sc-persimmon": PERSIMMON,
    "--sc-on-persimmon": textOn(PERSIMMON),
    "--sc-pool": colors.primary,
    "--sc-on-pool": textOn(colors.primary),
    "--sc-grout": `color-mix(in srgb, ${textOn(colors.primary) === NAVY ? "#ffffff" : NAVY} 30%, ${colors.primary})`,
    "--sc-sun": colors.accent,
    "--sc-on-sun": textOn(colors.accent),
    "--sc-footer": footer,
    "--sc-on-footer": textOn(footer),
    "--sc-footer-mark": contrast(colors.accent, footer) >= 3 ? colors.accent : textOn(footer),
    // The shared contact form reads these.
    "--brand": NAVY,
    "--accent": colors.accent,
    // The sign face is the template's voice, so "elegant" (the platform
    // default) keeps it; "modern" sets headlines in heavy Outfit, "soft" in
    // the rounded face. The motel script stays either way.
    "--sc-display": font === "elegant" ? "var(--sc-font-sign)" : font === "soft" ? SOFT_FONT_STACK : "var(--sc-font-sans)",
    "--sc-display-weight": font === "elegant" ? "400" : "800",
    "--sc-display-tracking": font === "elegant" ? "-0.01em" : "-0.03em",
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
  const price = (service: Service) => (service.priceCents === 0 ? "Free" : formatServicePrice(service, business.currency));
  const groups = groupServices(
    categories,
    services.filter((service) => service.isVisible)
  );
  const boards: Board[] = groups.map((group) => {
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
        price: price(service),
      })),
    };
  });
  const showMenu = shown.has("services") && boards.length > 0;
  const serviceCount = boards.reduce((sum, board) => sum + board.rows.length, 0);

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

  const visitHours = shown.has("visit") ? days : [];
  const hasHours = hours.length > 0;
  const showVisit = (shown.has("visit") || shown.has("contact")) && Boolean(address || hours.length || business.phone || business.email);
  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const askHref = showVisit ? "#contact" : null;
  const showHero = shown.has("hero");
  const showClose = shown.has("booking");

  // "Open Monday to Sunday on Palm Canyon Dr." style line for the close.
  const openDays = days.filter((day) => day.text !== "Closed");
  const openLine =
    openDays.length && shown.has("visit")
      ? `Open ${openDays.length === 7 ? "every day" : `${openDays[0].label} to ${openDays[openDays.length - 1].label}`}${business.address.line1 ? ` on ${business.address.line1.replace(/^\d+[a-z]?\s+/i, "")}` : ""}.`
      : "";

  // ---------- Navigation ----------
  const nav: NavLink[] = [
    showMenu ? { href: "#menu", label: "Menu" } : null,
    showAbout ? { href: "#about", label: "About" } : null,
    showGallery ? { href: "#work", label: "Our work" } : null,
    showTeam ? { href: "#team", label: "Team" } : null,
    showVisit ? { href: "#contact", label: "Visit" } : null,
  ].filter((link): link is NavLink => link !== null);

  // The hero's directory: where each part of the page is, and something useful about it.
  const street = business.address.line1.trim();
  const directory = ([
    showMenu
      ? {
          href: "#menu",
          label: "The menu",
          detail: boards.length > 1 ? `${boards.length} categories, ${serviceCount} services` : `${serviceCount} ${serviceCount === 1 ? "service" : "services"}`,
        }
      : null,
    showGallery ? { href: "#work", label: "Our work", detail: `${work.length} recent ${work.length === 1 ? "set" : "sets"}` } : null,
    showTeam ? { href: "#team", label: "The crew", detail: firstNames(people.map((person) => person.name)) } : null,
    showVisit
      ? {
          href: "#contact",
          label: "Find us",
          detail:
            shown.has("visit") && hasHours ? <TodayLine days={days} timezone={business.timezone} fallback={street || "Hours and directions"} /> : street || "Address and contact",
        }
      : null,
  ] as (DirectoryItem | null)[]).filter((item): item is DirectoryItem => item !== null);

  return (
    <div id="sundown-club" className={`${sundownSign.variable} ${sundownScript.variable} ${sundownSans.variable} ${styles.root} min-h-screen`} style={style}>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-[var(--sc-navy)] px-5 py-3 font-bold text-[var(--sc-chalk)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header name={business.name} logo={text("brand", "logo")} links={nav} bookHref={book} bookLabel={ctaLabel} />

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
            pricesHref={showMenu ? "#menu" : null}
            directory={directory}
          />
        ) : (
          <span id="top" />
        )}

        {showMenu ? (
          <ClubMenu
            heading={text("services", "heading", "The club menu")}
            intro={text("services", "intro")}
            boards={boards}
            bookHref={book}
            bookLabel={ctaLabel}
            askHref={askHref}
          />
        ) : null}

        {showAbout ? (
          <Club heading={text("about", "heading", "Welcome to the club")} body={aboutBody} image={text("about", "image")} name={business.name} facts={facts} demo={sample("about")} />
        ) : null}

        {showGallery ? <Postcards heading={text("gallery", "heading", "Greetings from the club")} items={work} instagram={text("contact", "instagram")} /> : null}

        {showTeam ? <Crew heading={text("team", "heading", "The crew")} intro={text("team", "intro")} people={people} sample={demo} bookHref={book} /> : null}

        {showReviews ? <Notes heading={text("reviews", "heading", "Postcards from guests")} reviews={reviews} demo={sample("reviews")} /> : null}

        {showFaqs ? <Rules heading={text("faqs", "heading", "Club rules")} items={faqs} askHref={askHref} /> : null}

        {showVisit ? (
          <FindUs
            heading={text("visit", "heading", "Find the club")}
            directions={shown.has("visit") ? text("visit", "directions") : ""}
            street={street}
            address={address}
            showMap={shown.has("visit") && sectionFlag(content, "visit", "showMap")}
            hours={visitHours}
            timezone={business.timezone}
            phone={business.phone}
            phoneHref={phoneHref}
            email={business.email}
            whatsappHref={shown.has("contact") ? waHref : null}
            socials={shown.has("contact") ? socials : []}
            form={showForm ? { slug: business.slug, demo, heading: text("contact", "heading", "Send us a note"), intro: text("contact", "intro") } : null}
          />
        ) : null}

        {showClose ? (
          <Sundown
            heading={text("booking", "heading", "Your chair is waiting.")}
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
