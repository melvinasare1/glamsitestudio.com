import { formatAddress, formatDuration, formatServicePrice, groupServices, hoursByDay } from "@glamsite/shared/format";
import { reviewRating, sectionFlag, sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { SiteData } from "@glamsite/shared/types";
import { bookingHref, brandColors, mapEmbedUrl } from "../shared";
import { imageSources } from "../media";
import { ContactForm } from "../ContactForm";
import styles from "./pivot.module.css";

const PAPER = "#f8f7f1";
const INK = "#28142d";
const CITRON = "#d5ef55";

function contrastInk(hex: string) {
  const c = (i: number) => { const n = parseInt(hex.slice(i, i + 2), 16) / 255; return n <= .03928 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; };
  const l = .2126 * c(1) + .7152 * c(3) + .0722 * c(5);
  return (l + .05) / .05 > 8 ? INK : PAPER;
}

export function PivotSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  const { business, categories, services, staff, hours } = data;
  const content = business.content;
  const shown = new Set(visibleSections(business.templateId, content));
  const text = (section: Parameters<typeof sectionText>[1], field: string, fallback = "") => sectionText(content, section, field, fallback);
  const colors = brandColors(business, { primary: INK, accent: CITRON });
  const style = { "--pv-ink": colors.primary, "--pv-accent": colors.accent, "--pv-paper": PAPER, "--pv-on-accent": contrastInk(colors.accent), "--pv-line": colors.primary, "--brand": colors.primary, "--accent": colors.accent } as React.CSSProperties;
  const book = bookingHref(business);
  const cta = text("hero", "ctaLabel", "Book an appointment");
  const heroWords = text("hero", "headline", "A good set changes your angle.").split(/\s+/);
  const groups = groupServices(categories, services.filter((item) => item.isVisible));
  const gallery = sectionItems(content, "gallery", "images").filter((item) => item.image);
  const reviews = sectionItems(content, "reviews", "items").filter((item) => item.quote);
  const faqs = sectionItems(content, "faqs", "items").filter((item) => item.question && item.answer);
  const people = staff.filter((item) => item.isVisible).sort((a, b) => a.position - b.position);
  const days = shown.has("visit") ? hoursByDay(hours) : [];
  const address = formatAddress(business.address);
  const showForm = shown.has("contact") && sectionFlag(content, "contact", "showForm");
  const nav = [groups.length ? ["#menu", "Menu"] : null, gallery.length ? ["#work", "Work"] : null, people.length ? ["#people", "People"] : null, address || days.length ? ["#visit", "Visit"] : null].filter(Boolean) as string[][];
  const image = (src: string, alt: string, sizes: string) => {
    const props = imageSources(src, 1440, sizes);
    return <img {...props} alt={alt} loading="lazy" decoding="async" />;
  };

  return <div className={styles.root} style={style}>
    <a className={styles.skip} href="#main">Skip to content</a>
    <header className={styles.header}>
      <a className={styles.wordmark} href="#top" aria-label={`${business.name}, home`}><span className={styles.mark} aria-hidden="true">P</span><span>{text("brand", "logo", business.name)}</span></a>
      <nav aria-label="Main navigation">{nav.map(([href, label]) => <a key={href} href={href}>{label}</a>)}</nav>
      <a className={styles.book} href={book}>{cta}<span aria-hidden="true">↗</span></a>
    </header>

    <main id="main">
      {shown.has("hero") && <section className={styles.hero} id="top">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span className={styles.pulse} />{text("hero", "tagline", "NAIL STUDIO · RICHMOND, VA")}</p>
          <h1>{heroWords.map((word, i) => <span key={`${word}-${i}`}>{i === heroWords.length - 1 ? <em>{word}</em> : word}{i === 2 ? <br /> : " "}</span>)}</h1>
          <p className={styles.lede}>{text("hero", "subheadline", "Thoughtful nail care and considered color, made for wherever you’re headed next.")}</p>
          <div className={styles.heroActions}><a className={styles.cta} href={book}>{cta}<span>↗</span></a>{groups.length > 0 && <a className={styles.textLink} href="#menu">Explore the menu <span>↓</span></a>}</div>
          <div className={styles.heroNote}><span>01 / 04</span><span>Color, shape, and a little room to move.</span></div>
        </div>
        <div className={styles.heroVisual}>
          {text("hero", "image") ? image(text("hero", "image"), `${business.name} nail studio`, "(max-width: 760px) 100vw, 52vw") : <div className={styles.photoPlaceholder}>A little room<br />to move.</div>}
          <svg className={styles.orbit} viewBox="0 0 520 520" fill="none" aria-hidden="true"><path d="M482 81C372 13 217 36 128 122 38 209 20 347 99 433c79 86 215 101 315 39 82-51 118-145 98-227"/><path d="M457 95c-94-55-224-39-298 35-75 75-89 189-23 261 65 72 179 85 263 33 69-42 99-120 83-189"/><circle cx="485" cy="245" r="8"/></svg>
          <div className={styles.photoLabel}><span>STUDIO NOTES</span><strong>Precision with<br />a point of view.</strong></div>
          <span className={styles.imageIndex}>RVA / 01</span>
        </div>
        <div className={styles.heroRail}><span>NAIL CARE, IN MOTION</span><span>37° 32′ N&nbsp;&nbsp; 77° 26′ W</span></div>
      </section>}

      {shown.has("services") && groups.length > 0 && <section className={styles.menu} id="menu">
        <div className={styles.sectionIntro}><p className={styles.eyebrow}>THE MENU <span>02 — 04</span></p><h2>{text("services", "heading", "Find your next move.")}</h2><p>{text("services", "intro", "A clean shape, a fresh color, or something all your own. Here’s where to start.")}</p></div>
        <div className={styles.menuGroups}>{groups.map((group, i) => <article className={styles.menuGroup} key={group.category?.id ?? "other"}><div className={styles.groupHead}><span className={styles.groupNumber}>0{i + 1}</span><h3>{group.category?.name ?? "More services"}</h3><span className={styles.groupArrow} aria-hidden="true">↘</span></div>{group.services.map((service) => <a className={styles.service} key={service.id} href={service.isBookable && book.startsWith("/") ? `${book}?service=${encodeURIComponent(service.id)}` : book}><span><strong>{service.name}</strong>{service.description && <small>{service.description}</small>}</span><span className={styles.serviceMeta}><small>{formatDuration(service.durationMinutes)}</small><strong>{service.priceCents === 0 ? "Free" : formatServicePrice(service, business.currency)}</strong></span><span className={styles.rowArrow} aria-hidden="true">↗</span></a>)}</article>)}</div>
      </section>}

      {shown.has("gallery") && gallery.length > 0 && <section className={styles.work} id="work"><div className={styles.workHead}><div><p className={styles.eyebrow}>STUDY IN COLOR <span>03 — 04</span></p><h2>{text("gallery", "heading", "The details make it.")}</h2></div><span className={styles.workCount}>{String(gallery.length).padStart(2, "0")} / SELECTED SETS</span></div><div className={styles.gallery}>{gallery.slice(0, 6).map((item, i) => <figure className={`${styles.galleryItem} ${i === 1 || i === 4 ? styles.galleryTall : ""}`} key={`${item.image}-${i}`}>{image(item.image, item.caption || `Nail work ${i + 1}`, "(max-width: 760px) 50vw, 30vw")}<figcaption><span>SET / {String(i + 1).padStart(2, "0")}</span>{item.caption && <strong>{item.caption}</strong>}</figcaption></figure>)}</div></section>}

      {shown.has("about") && text("about", "body") && <section className={styles.about} id="about"><div className={styles.aboutGraphic} aria-hidden="true"><span className={styles.bigP}>P</span><span className={styles.graphicLabel}>FIND YOUR<br />OWN LINE</span><svg viewBox="0 0 360 360" fill="none"><path d="M44 300C75 106 188 47 302 62M76 311C104 143 201 91 294 98M111 321C137 179 220 132 285 135"/><circle cx="300" cy="62" r="8"/></svg></div><div className={styles.aboutCopy}><p className={styles.eyebrow}>A DIFFERENT KIND OF NAIL APPOINTMENT</p><h2>{text("about", "heading", "Good work has a rhythm.")}</h2><p>{text("about", "body")}</p><a className={styles.textLink} href={book}>Come through <span>↗</span></a></div></section>}

      {shown.has("team") && people.length > 0 && <section className={styles.people} id="people"><div className={styles.workHead}><div><p className={styles.eyebrow}>THE PEOPLE BEHIND THE POLISH</p><h2>{text("team", "heading", "Meet your artists.")}</h2></div><p className={styles.teamIntro}>{text("team", "intro", "Good hands, good energy, and an eye for the little things.")}</p></div><div className={styles.peopleGrid}>{people.map((person, i) => <article className={styles.person} key={person.id}>{person.photoUrl ? image(person.photoUrl, person.name, "(max-width: 760px) 80vw, 30vw") : <div className={styles.personEmpty}><span>0{i + 1}</span><b>{person.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</b></div>}<div className={styles.personInfo}><div><h3>{person.name}</h3><p>{person.role}</p></div><span>↗</span></div>{person.bio && <p className={styles.bio}>{person.bio}</p>}</article>)}</div></section>}

      {shown.has("reviews") && reviews.length > 0 && <section className={styles.words}><p className={styles.eyebrow}>IN GOOD COMPANY {demo || data.samples?.includes("reviews") ? <span>DEMO REVIEWS</span> : null}</p><div className={styles.quoteMark}>“</div><div className={styles.quoteGrid}>{reviews.slice(0, 3).map((item, i) => <blockquote key={`${item.name}-${i}`}><div className={styles.stars} aria-label={`${reviewRating(item) ?? "5"} star review`}>{"★".repeat(reviewRating(item) ?? 5)}</div><p>{item.quote}</p><footer><strong>{item.name}</strong><span>{item.source}</span></footer></blockquote>)}</div></section>}

      {shown.has("faqs") && faqs.length > 0 && <section className={styles.faq}><div><p className={styles.eyebrow}>GOOD TO KNOW</p><h2>{text("faqs", "heading", "A few quick answers.")}</h2></div><div className={styles.faqList}>{faqs.map((item, i) => <details key={item.question}><summary><span>0{i + 1}</span>{item.question}<b aria-hidden="true">+</b></summary><p>{item.answer}</p></details>)}</div></section>}

      {(shown.has("visit") || shown.has("contact") || shown.has("booking")) && <section className={styles.visit} id="visit"><span id="contact" className={styles.contactAnchor} /><div><p className={styles.eyebrow}>MAKE YOUR WAY HERE <span>04 — 04</span></p><h2>{text("booking", "heading", "Ready when you are.")}</h2><p className={styles.visitCopy}>{text("booking", "body", "Take a little time for yourself. We’ll take care of the details.")}</p><a className={styles.cta} href={book}>{text("booking", "ctaLabel", cta)}<span>↗</span></a></div><div className={styles.visitDetails}>{address && <div><span>FIND US</span><p>{address}</p>{shown.has("visit") && text("visit", "directions") && <p>{text("visit", "directions")}</p>}</div>}{days.length > 0 && <div><span>STUDIO HOURS</span>{days.map((day) => <p key={day.weekday}><strong>{day.label}</strong><span>{day.text}</span></p>)}</div>}{business.phone && <div><span>SAY HELLO</span><a href={`tel:${business.phone.replace(/[^+\d]/g, "")}`}>{business.phone} ↗</a>{business.email && <a href={`mailto:${business.email}`}>{business.email} ↗</a>}</div>}{(["instagram", "tiktok", "facebook"] as const).map((key) => { const href = shown.has("contact") ? text("contact", key) : ""; return href ? <a key={key} href={href} target="_blank" rel="noreferrer">{key} ↗</a> : null; })}</div>{showForm && <div className={styles.contactForm}><p className={styles.eyebrow}>{text("contact", "heading", "Say hello")}</p><p>{text("contact", "intro")}</p><ContactForm slug={business.slug} demo={demo} /></div>}{shown.has("visit") && sectionFlag(content, "visit", "showMap") && address && <iframe className={styles.map} title={`Map showing ${address}`} src={mapEmbedUrl(address)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /> }<div className={styles.visitFoot}><a href="#top">PIVOT / BACK TO TOP ↑</a><span>RICHMOND, VIRGINIA · EST. FOR YOU</span></div></section>}
    </main>
    <footer className={styles.footer}><a href="#top">{business.name}<span>®</span></a><span>{business.address.city || "YOUR NEIGHBORHOOD"} · BY APPOINTMENT</span><a href={book}>BOOK A CHAIR ↗</a></footer>
  </div>;
}
