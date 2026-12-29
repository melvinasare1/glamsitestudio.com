import Image from "next/image";
import { Plus } from "lucide-react";
import { reviewRating, sectionFlag, sectionItems, sectionText, type ListItem } from "@glamsite/shared/site-content";
import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { visibleSections } from "@glamsite/shared/templates";
import type { SiteData } from "@glamsite/shared/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { ContactForm } from "../ContactForm";
import { HeroPhoto } from "../HeroPhoto";
import { capPhoneDensity } from "../media";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont, mapEmbedUrl } from "../shared";
import { Header } from "./Header";
import { PriceList, type PriceGroup } from "./PriceList";
import { Rail } from "./Rail";
import { luxeSans, luxeSerif } from "./fonts";
import { CHAMPAGNE, ESPRESSO, luxePalette } from "./palette";
import { BookButton, PartedHeadline, SampleNote, Socials, TextLink, Wordmark, type NavLink, type SocialLink } from "./parts";
import styles from "./luxe.module.css";

/**
 * Luxe: a private hair house, built around the parting. One off-centre line
 * runs down the page; the headline falls either side of it, the gallery
 * slides out from it and the price list hangs along it.
 *
 * Three colours: the owner's main colour (espresso) and accent (champagne),
 * and a fixed cream. See DESIGN.md.
 */

/** Our own booking page understands ?service=; partner links and "#contact" are left alone. */
function bookService(bookHref: string, serviceId: string) {
  return /^\/(.*\/)?book$/.test(bookHref) ? `${bookHref}?service=${encodeURIComponent(serviceId)}` : bookHref;
}

function Review({ item, lead = false }: { item: ListItem; lead?: boolean }) {
  const rating = reviewRating(item);
  const length = item.quote.length <= 110 ? styles.quoteShort : item.quote.length <= 260 ? styles.quoteMedium : styles.quoteLong;
  return (
    <figure className={lead ? `${styles.leadReview} ${length}` : styles.review}>
      <blockquote>&ldquo;{item.quote}&rdquo;</blockquote>
      {item.name || item.source || rating ? (
        <figcaption>
          {item.name ? <strong>{item.name}</strong> : null}
          {item.source ? <span>{item.source}</span> : null}
          {rating ? <span>{rating} out of 5 stars</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function LuxeSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  // Labels the demo's invented reviews and facts, in the demo and on sites still showing them.
  const sample = (key: "reviews" | "about") => demo || Boolean(data.samples?.includes(key));
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (key: Parameters<typeof sectionText>[1], field: string, fallback = "") => sectionText(content, key, field, fallback);

  // ---------- Look ----------
  const colors = brandColors(business, { primary: ESPRESSO, accent: CHAMPAGNE });
  const palette = luxePalette(colors.primary, colors.accent);
  const font = brandFont(business);
  const style = {
    ...palette,
    "--lx-heading": font === "modern" ? "var(--lx-font-sans)" : font === "soft" ? SOFT_FONT_STACK : "var(--lx-font-serif)",
    // The shared contact form reads these.
    "--brand": palette["--lx-ink"],
    "--accent": "transparent",
  } as React.CSSProperties;

  // ---------- Contact and booking ----------
  const address = formatAddress(business.address);
  const showContact = shown.has("contact");
  const phoneHref = business.phone ? telHref(business.phone) : null;
  const whatsapp = text("contact", "whatsapp");
  const waHref = showContact && whatsapp ? whatsappHref(whatsapp, business.address.country) : null;
  const socials = showContact
    ? (["instagram", "tiktok", "facebook"] as const).map((key): SocialLink => ({ key, href: text("contact", key) })).filter((item) => item.href)
    : [];
  const showForm = showContact && sectionFlag(content, "contact", "showForm");
  const days = shown.has("visit") && hours.length ? hoursByDay(hours) : [];
  const showAddress = shown.has("visit") && Boolean(address);
  const showDetails = showContact && Boolean(phoneHref || business.email || waHref || socials.length);
  const showVisit = Boolean(showDetails || showForm || days.length || showAddress);
  // Without online booking the Book buttons go to the contact section; if that's hidden too, to the phone or email.
  const target = bookingHref(business);
  const book = target === "#contact" && !showVisit ? phoneHref ?? (business.email ? `mailto:${business.email}` : "#top") : target;
  const ctaLabel = text("hero", "ctaLabel");

  // ---------- Content for each block ----------
  const heroImage = text("hero", "image");
  const heroMobileImage = text("hero", "mobileImage");
  const showHero = shown.has("hero");
  const tagline = text("hero", "tagline");
  const subheadline = text("hero", "subheadline");

  const work = sectionItems(content, "gallery", "images").filter((item) => item.image);
  const showWork = shown.has("gallery") && work.length > 0;

  const aboutBody = text("about", "body");
  const aboutImage = text("about", "image");
  const facts = sectionItems(content, "about", "facts").filter((item) => item.value);
  const showAbout = shown.has("about") && Boolean(aboutBody || aboutImage);

  const priceGroups: PriceGroup[] = groupServices(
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
      price: formatServicePrice(service, business.currency),
      href: business.bookingMode === "none" || !service.isBookable ? null : bookService(book, service.id),
    })),
  }));
  const showPrices = shown.has("services") && priceGroups.length > 0;

  const people = staff.filter((person) => person.isVisible).sort((a, b) => a.position - b.position);
  const showTeam = shown.has("team") && people.length > 0;
  const anyPortrait = people.some((person) => person.photoUrl);

  const reviews = sectionItems(content, "reviews", "items").filter((item) => item.quote);
  const showReviews = shown.has("reviews") && reviews.length > 0;
  const faqs = sectionItems(content, "faqs", "items").filter((item) => item.question && item.answer);
  const showFaqs = shown.has("faqs") && faqs.length > 0;

  const nav = [
    showWork && { href: "#gallery", label: "Gallery" },
    showAbout && { href: "#about", label: "About" },
    showPrices && { href: "#prices", label: "Prices" },
    showTeam && { href: "#team", label: "Team" },
    showVisit && { href: "#contact", label: "Contact" },
  ].filter((link): link is NavLink => Boolean(link));

  const hasHeroPhoto = Boolean(heroImage || heroMobileImage);
  const contactHeading = text("contact", "heading", "Get in touch");

  return (
    <div id="top" style={style} className={`${luxeSerif.variable} ${luxeSans.variable} ${styles.root}`}>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <Header name={business.name} logo={text("brand", "logo")} links={nav} bookHref={book} bookLabel={ctaLabel} overHero={showHero} overPhoto={hasHeroPhoto} />

      <main id="main">
        {showHero ? (
          <section className={`${styles.hero} ${hasHeroPhoto ? styles.heroPhoto : ""}`}>
            {hasHeroPhoto ? (
              <div className={styles.heroImage}>
                <HeroPhoto image={heroImage} mobileImage={heroMobileImage} priority className="object-cover object-[50%_25%] md:object-[72%_25%]" />
              </div>
            ) : null}
            <div className={styles.heroCopy}>
              <PartedHeadline as="h1" text={text("hero", "headline", business.name)} />
              <div className={styles.heroFoot}>
                {tagline ? <p className={styles.tagline}>{tagline}</p> : <span />}
                <div className={styles.heroAction}>
                  {subheadline ? <p>{subheadline}</p> : null}
                  <div className={styles.actions}>
                    <BookButton href={book} label={ctaLabel} />
                    {showPrices ? <TextLink href="#prices">See prices</TextLink> : null}
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {showWork ? (
          <section id="gallery" className={styles.gallerySection}>
            <Rail
              label="Photos of our work"
              intro={
                <>
                  <h2 className={styles.h2}>{text("gallery", "heading", "Our work")}</h2>
                  {demo ? <SampleNote>Sample photos</SampleNote> : null}
                </>
              }
            >
              {work.map((item, index) => (
                <li key={`${item.image}-${index}`}>
                  <div className={styles.frame}>
                    <Image
                      src={item.image}
                      alt={item.caption || `Our work, photo ${index + 1}`}
                      fill
                      sizes={capPhoneDensity("(min-width: 1024px) 460px, (min-width: 640px) 360px, 78vw")}
                      className="object-cover object-[50%_25%]"
                    />
                  </div>
                  {item.caption ? <p>{item.caption}</p> : null}
                </li>
              ))}
            </Rail>
          </section>
        ) : null}

        {showAbout ? (
          <section id="about" className={`${styles.about} ${aboutImage ? "" : styles.aboutPlain}`}>
            {aboutImage ? (
              <div className={styles.aboutImage}>
                <Image src={aboutImage} alt="" fill sizes={capPhoneDensity("(min-width: 1024px) 50vw, 100vw")} className="object-cover" />
              </div>
            ) : null}
            <div className={styles.aboutCopy}>
              <h2 className={styles.h2}>{text("about", "heading", "About us")}</h2>
              {aboutBody ? <p className={styles.story}>{aboutBody}</p> : null}
              {facts.length ? (
                <>
                  <dl className={styles.facts}>
                    {facts.map((fact, index) => (
                      <div key={index}>
                        <dt>{fact.value}</dt>
                        <dd>{fact.label}</dd>
                      </div>
                    ))}
                  </dl>
                  {sample("about") ? <SampleNote>Sample facts</SampleNote> : null}
                </>
              ) : null}
            </div>
          </section>
        ) : null}

        {showPrices ? (
          <section id="prices" className={styles.section}>
            <PriceList
              groups={priceGroups}
              intro={
                <>
                  <h2 className={styles.h2}>{text("services", "heading", "Price list")}</h2>
                  {text("services", "intro") ? <p className={styles.lede}>{text("services", "intro")}</p> : null}
                </>
              }
            />
          </section>
        ) : null}

        {showTeam ? (
          <section id="team" className={`${styles.section} ${styles.ruled}`}>
            <div className={styles.container}>
              <h2 className={styles.h2}>{text("team", "heading", "Meet the team")}</h2>
              {demo && anyPortrait ? <SampleNote>Sample photos</SampleNote> : null}
              {text("team", "intro") ? <p className={styles.lede}>{text("team", "intro")}</p> : null}
              <ul className={`${styles.team} ${people.length === 1 ? styles.teamOne : people.length === 3 ? styles.teamThree : ""}`}>
                {people.map((person) => (
                  <li key={person.id}>
                    {person.photoUrl ? (
                      <div className={styles.portrait}>
                        <Image
                          src={person.photoUrl}
                          alt={person.name}
                          fill
                          sizes={capPhoneDensity("(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw")}
                          className="object-cover object-[50%_25%]"
                        />
                      </div>
                    ) : anyPortrait ? (
                      <div aria-hidden className={`${styles.portrait} ${styles.initial}`}>
                        {person.name.trim().charAt(0)}
                      </div>
                    ) : null}
                    <h3 className={anyPortrait || person.name.length > 12 ? styles.name : `${styles.name} ${styles.nameLarge}`}>{person.name}</h3>
                    {person.role ? <p className={styles.role}>{person.role}</p> : null}
                    {person.bio ? <p className={styles.bio}>{person.bio}</p> : null}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {showReviews ? (
          <section className={styles.reviews}>
            <div className={styles.container}>
              <div className={styles.reviewsHead}>
                <h2>{text("reviews", "heading", "Kind words")}</h2>
                {sample("reviews") ? <SampleNote>Sample reviews</SampleNote> : null}
              </div>
              <Review item={reviews[0]} lead />
              {reviews.length > 1 ? (
                <div className={styles.moreReviews}>
                  {reviews.slice(1).map((item, index) => (
                    <Review key={index} item={item} />
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {showFaqs ? (
          <section className={styles.section}>
            <div className={`${styles.container} ${styles.split}`}>
              <h2 className={styles.h2}>{text("faqs", "heading", "Good to know")}</h2>
              <div className={styles.faqs}>
                {faqs.map((item, index) => (
                  <details key={index}>
                    <summary>
                      {item.question}
                      <Plus className="size-5 shrink-0" strokeWidth={1.5} aria-hidden />
                    </summary>
                    <p>{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {showVisit ? (
          <section id="contact" className={`${styles.section} ${styles.ruled}`}>
            <div className={styles.container}>
              <h2 className={styles.h2}>{showAddress || days.length ? text("visit", "heading", "Visit us") : contactHeading}</h2>
              <div className={styles.visit}>
                {showAddress ? (
                  <div>
                    <h3>Find us</h3>
                    <address>{address}</address>
                    {text("visit", "directions") ? <p className={styles.quiet}>{text("visit", "directions")}</p> : null}
                    <TextLink href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}>Get directions</TextLink>
                  </div>
                ) : null}
                {days.length ? (
                  <div>
                    <h3>Opening hours</h3>
                    <dl className={styles.hours}>
                      {days.map((day) => (
                        <div key={day.weekday}>
                          <dt>{day.label}</dt>
                          <dd>{day.text}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : null}
                {showDetails ? (
                  <div>
                    <h3>Contact</h3>
                    {!showForm && text("contact", "intro") ? <p className={styles.quiet}>{text("contact", "intro")}</p> : null}
                    <ul className={styles.contactLinks}>
                      {phoneHref ? (
                        <li>
                          <TextLink href={phoneHref}>{business.phone}</TextLink>
                        </li>
                      ) : null}
                      {business.email ? (
                        <li>
                          <TextLink href={`mailto:${business.email}`}>{business.email}</TextLink>
                        </li>
                      ) : null}
                      {waHref ? (
                        <li>
                          <TextLink href={waHref}>WhatsApp us</TextLink>
                        </li>
                      ) : null}
                    </ul>
                    <Socials links={socials} />
                  </div>
                ) : null}
              </div>
              {showForm || (showAddress && sectionFlag(content, "visit", "showMap")) ? (
                <div className={styles.reach}>
                  {showAddress && sectionFlag(content, "visit", "showMap") ? (
                    <iframe
                      title={`Map of ${business.name}`}
                      src={mapEmbedUrl(address)}
                      className={styles.map}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  ) : null}
                  {showForm ? (
                    <div className={styles.form}>
                      <h3>{showAddress || days.length ? contactHeading : "Send us a message"}</h3>
                      {text("contact", "intro") ? <p className={styles.quiet}>{text("contact", "intro")}</p> : null}
                      <ContactForm slug={business.slug} demo={demo} />
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {shown.has("booking") ? (
          <section className={styles.close}>
            <PartedHeadline as="h2" text={text("booking", "heading", "Ready for your next look?")} />
            <div className={styles.closeAction}>
              {text("booking", "body") ? <p>{text("booking", "body")}</p> : null}
              <BookButton href={book} label={text("booking", "ctaLabel")} />
            </div>
          </section>
        ) : null}
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerRow}>
          <Wordmark name={business.name} logo={text("brand", "footerLogo") || text("brand", "logo")} />
          {nav.length ? (
            <nav aria-label="Footer">
              {nav.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </nav>
          ) : null}
        </div>
        <div className={styles.footerRow}>
          <p>
            © {new Date().getFullYear()} {business.name}
            {address ? `, ${address}` : ""}
          </p>
          <p>
            Website by <a href="https://glamsitestudio.com">Glam Site Studios</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
