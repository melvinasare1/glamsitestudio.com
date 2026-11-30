import { sectionItems, sectionText } from "@glamsite/shared/site-content";
import { visibleSections } from "@glamsite/shared/templates";
import type { SiteData } from "@glamsite/shared/types";
import { bookingHref, brandColors, inkOn } from "../shared";
import { HeavenlyMassageHeader } from "./HeavenlyMassageHeader";
import { HeavenlyMassageHero } from "./HeavenlyMassageHero";
import { HeavenlyMassageTreatments } from "./HeavenlyMassageTreatments";
import { HeavenlyMassageAbout } from "./HeavenlyMassageAbout";
import { HeavenlyMassageMenu } from "./HeavenlyMassageMenu";
import { HeavenlyMassageBookingCTA } from "./HeavenlyMassageBookingCTA";
import { HeavenlyMassageFAQContact } from "./HeavenlyMassageFAQContact";
import { HeavenlyMassageFooter } from "./HeavenlyMassageFooter";
import { heavenlySans, heavenlySerif } from "./fonts";

const HEAVENLY = {
  cream: "#fbf5ef",
  paper: "#fffaf5",
  sand: "#eee2d8",
  olive: "#304321",
  oliveDark: "#253719",
  ink: "#281b14",
  muted: "#78695e",
  line: "rgba(83, 62, 45, 0.17)",
};

export function HeavenlyMassageSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  const { business } = data;
  const { content } = business;
  const shown = new Set(visibleSections(business.templateId, content));
  const book = demo ? "#booking" : bookingHref(business);
  // Only sections this template actually renders, and only while the owner
  // has them switched on — "Testimonials" and "Opening hours" are left out
  // entirely: this template has no reviews or opening-hours section to link to.
  const navLinks = [
    shown.has("services") ? { href: "#services", label: "Treatments" } : null,
    shown.has("about") ? { href: "#about", label: "About" } : null,
    shown.has("faqs") ? { href: "#faqs", label: "FAQs" } : null,
    shown.has("contact") ? { href: "#contact", label: "Contact" } : null,
  ].filter((link): link is { href: string; label: string } => link !== null);

  // Main colour drives buttons and highlights (olive by default); accent
  // drives soft backgrounds (sand by default). Falls back to the template's
  // own palette until the owner picks their own in Business details.
  const colors = brandColors(business, { primary: HEAVENLY.olive, accent: HEAVENLY.sand });
  // Its own colour, independent of Main colour, so the footer doesn't have to
  // match the buttons.
  const footerColorRaw = sectionText(content, "brand", "footerColor");
  const footerColor = /^#[0-9a-f]{6}$/i.test(footerColorRaw) ? footerColorRaw : HEAVENLY.olive;
  const style = {
    "--hm-cream": HEAVENLY.cream,
    "--hm-paper": HEAVENLY.paper,
    "--hm-sand": colors.accent,
    "--hm-olive": colors.primary,
    "--hm-olive-dark": `color-mix(in srgb, ${colors.primary} 82%, black)`,
    "--hm-olive-ink": inkOn(colors.primary, HEAVENLY.ink, "#ffffff"),
    "--hm-footer": footerColor,
    "--hm-footer-ink": inkOn(footerColor, HEAVENLY.ink, "#ffffff"),
    "--hm-footer-ink-85": `color-mix(in srgb, ${inkOn(footerColor, HEAVENLY.ink, "#ffffff")} 85%, transparent)`,
    "--hm-footer-ink-75": `color-mix(in srgb, ${inkOn(footerColor, HEAVENLY.ink, "#ffffff")} 75%, transparent)`,
    "--hm-footer-ink-65": `color-mix(in srgb, ${inkOn(footerColor, HEAVENLY.ink, "#ffffff")} 65%, transparent)`,
    "--hm-footer-line": `color-mix(in srgb, ${inkOn(footerColor, HEAVENLY.ink, "#ffffff")} 20%, transparent)`,
    "--hm-ink": HEAVENLY.ink,
    "--hm-muted": HEAVENLY.muted,
    "--hm-line": HEAVENLY.line,
    "--hm-heading": "var(--hm-font-serif)",
    "--hm-body": "var(--hm-font-sans)",
    // The shared contact form reads these.
    "--brand": colors.primary,
    "--accent": colors.accent,
  } as React.CSSProperties;

  return (
    <div
      style={style}
      className={`${heavenlySerif.variable} ${heavenlySans.variable} min-h-screen bg-[var(--hm-cream)] font-[family-name:var(--hm-body)] text-[var(--hm-ink)] antialiased`}
    >
      <HeavenlyMassageHeader
        businessName={business.name}
        logo={sectionText(content, "brand", "logo")}
        bookingHref={book}
        links={navLinks}
        overHero={shown.has("hero")}
      />
      <main id="top">
        {shown.has("hero") ? (
          <HeavenlyMassageHero
            headline={sectionText(content, "hero", "headline", "Relax, restore and rebalance")}
            tagline={sectionText(content, "hero", "tagline")}
            subheadline={sectionText(content, "hero", "subheadline")}
            image={sectionText(content, "hero", "image")}
            mobileImage={sectionText(content, "hero", "mobileImage")}
            secondaryImage={sectionText(content, "hero", "secondaryImage")}
            bookingHref={book}
            bookingLabel={sectionText(content, "hero", "ctaLabel", "Book appointment")}
          />
        ) : null}
        {shown.has("services") ? (
          <HeavenlyMassageTreatments
            highlights={sectionItems(content, "services", "highlights")
              .filter((item) => item.image && item.title)
              .map((item) => ({ image: item.image, title: item.title }))}
          />
        ) : null}
        {shown.has("about") ? <HeavenlyMassageAbout bookingHref={book} /> : null}
        {shown.has("services") ? <HeavenlyMassageMenu categories={data.categories} services={data.services} bookingHref={book} currency={business.currency} /> : null}
        {shown.has("booking") ? <HeavenlyMassageBookingCTA bookingHref={book} /> : null}
        <HeavenlyMassageFAQContact
          items={(content.faqs?.items as {question:string;answer:string}[] | undefined) ?? []}
          slug={business.slug}
          demo={demo}
          showFaqs={shown.has("faqs")}
          showContact={shown.has("contact")}
        />
        <HeavenlyMassageFooter name={business.name} email={business.email} phone={business.phone} bookingHref={book} instagram={sectionText(content, "contact", "instagram")} tiktok={sectionText(content, "contact", "tiktok")} facebook={sectionText(content, "contact", "facebook")} />
      </main>
    </div>
  );
}
