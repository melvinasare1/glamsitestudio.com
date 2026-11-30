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

  // Main colour drives buttons and highlights (olive by default); accent
  // drives soft backgrounds (sand by default). Falls back to the template's
  // own palette until the owner picks their own in Business details.
  const colors = brandColors(business, { primary: HEAVENLY.olive, accent: HEAVENLY.sand });
  const style = {
    "--hm-cream": HEAVENLY.cream,
    "--hm-paper": HEAVENLY.paper,
    "--hm-sand": colors.accent,
    "--hm-olive": colors.primary,
    "--hm-olive-dark": `color-mix(in srgb, ${colors.primary} 82%, black)`,
    "--hm-olive-ink": inkOn(colors.primary, HEAVENLY.ink, "#ffffff"),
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
        <HeavenlyMassageBookingCTA bookingHref={book} />
        <HeavenlyMassageFAQContact items={(content.faqs?.items as {question:string;answer:string}[] | undefined) ?? []} slug={business.slug} demo={demo} />
        <HeavenlyMassageFooter name={business.name} email={business.email} phone={business.phone} bookingHref={book} instagram={sectionText(content, "contact", "instagram")} tiktok={sectionText(content, "contact", "tiktok")} facebook={sectionText(content, "contact", "facebook")} />
      </main>
    </div>
  );
}
