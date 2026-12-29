import { sitePath } from "@glamsite/shared/domain";
import { formatAddress, hoursByDay } from "@glamsite/shared/format";
import { isSectionEnabled, sectionFlag, sectionText } from "@glamsite/shared/site-content";
import { templateShowsSection } from "@glamsite/shared/templates";
import type { SiteData } from "@glamsite/shared/types";
import { telHref } from "@/lib/contact";
import { SOFT_FONT_STACK, bookingHref, brandColors, brandFont, inkOn, opensInNewTab } from "../shared";
import { hairStudioSans, hairStudioSerif } from "./fonts";
import { HairStudioShop } from "./HairStudioShop";
import type { ContactDetails } from "./ContactSheet";

/**
 * Hair Studio: a one-screen wig try-on shop. The page is the shop: every
 * wig, worn in its product photo, stands on a turning ring, and "The pieces"
 * panel sells that wig plus the shop's other products as a complete look. Booking and contact are
 * header links, not scrolled sections.
 *
 * Warm ivory ground and near-black ink by default. The owner's main colour
 * becomes the ink; their accent becomes the ground when it's light enough
 * to read dark ink on, otherwise the default ivory is kept.
 */
const HAIR_STUDIO = { ink: "#1c1714", ground: "#efe9e1" };

export function HairStudioSite({ data, demo = false }: { data: SiteData; demo?: boolean }) {
  const { business, products, hours } = data;
  const { content } = business;
  const shows = (key: "hero" | "shop" | "booking" | "contact") =>
    templateShowsSection(business.templateId, key) && isSectionEnabled(content, key);

  const colors = brandColors(business, { primary: HAIR_STUDIO.ink, accent: HAIR_STUDIO.ground });
  const ink = inkOn(colors.primary) === "#ffffff" ? colors.primary : HAIR_STUDIO.ink;
  const ground = inkOn(colors.accent) === "#1f1f1f" ? colors.accent : HAIR_STUDIO.ground;
  const font = brandFont(business);
  const serif = font === "modern" ? "var(--hs-font-sans)" : font === "soft" ? SOFT_FONT_STACK : "var(--hs-font-serif)";

  const style = {
    "--hs-ink": ink,
    "--hs-ground": ground,
    "--hs-panel": `color-mix(in srgb, ${ground} 70%, white)`,
    "--hs-card": `color-mix(in srgb, ${ink} 6%, ${ground})`,
    "--hs-line": `color-mix(in srgb, ${ink} 14%, transparent)`,
    "--hs-muted": `color-mix(in srgb, ${ink} 62%, ${ground})`,
    "--hs-serif": serif,
    // CartDrawer comes from the Salon template and reads its variables.
    "--sl-ink": ink,
    "--sl-muted": `color-mix(in srgb, ${ink} 62%, white)`,
    "--sl-line": `color-mix(in srgb, ${ink} 14%, transparent)`,
    "--sl-accent-soft": `color-mix(in srgb, ${ink} 6%, ${ground})`,
    "--sl-dark": ink,
    "--sl-dark-ink": ground,
    "--sl-heading": serif,
  } as React.CSSProperties;

  const book = shows("booking") ? bookingHref(business) : null;
  // bookingHref falls back to "#contact" when online booking is off; here that means the contact sheet.
  const bookHref = book && book !== "#contact" ? book : null;

  const contact: ContactDetails | null = shows("contact")
    ? {
        heading: sectionText(content, "contact", "heading", "Get in touch"),
        intro: sectionText(content, "contact", "intro"),
        phone: business.phone ?? "",
        phoneHref: business.phone ? telHref(business.phone) : null,
        email: business.email ?? "",
        address: formatAddress(business.address),
        hours: hours.length ? hoursByDay(hours).map((row) => ({ label: row.label, text: row.text })) : [],
        socials: (["instagram", "tiktok", "facebook"] as const)
          .map((key) => ({ label: key === "tiktok" ? "TikTok" : key[0].toUpperCase() + key.slice(1), href: sectionText(content, "contact", key) }))
          .filter((item) => item.href),
        showForm: sectionFlag(content, "contact", "showForm"),
      }
    : null;

  const hero = shows("hero");

  return (
    <div
      style={style}
      className={`${hairStudioSerif.variable} ${hairStudioSans.variable} bg-[var(--hs-ground)] font-[family-name:var(--hs-font-sans)] text-[var(--hs-ink)] antialiased`}
    >
      <style>{`@keyframes hs-fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}.hs-fade{animation:hs-fade .35s ease-out}.hs-card{transition:transform .7s cubic-bezier(.22,1,.36,1),filter .7s ease,opacity .7s ease}@media (prefers-reduced-motion:reduce){.hs-fade{animation:none}.hs-card{transition:none}}`}</style>
      <HairStudioShop
        businessName={business.name}
        businessSlug={business.slug}
        checkoutHref={sitePath(business.slug, "/shop/checkout")}
        logoUrl={sectionText(content, "brand", "logo")}
        announcement={hero ? sectionText(content, "hero", "tagline") : ""}
        headline={hero ? sectionText(content, "hero", "headline", "Find your look.") : "Find your look."}
        intro={hero ? sectionText(content, "hero", "subheadline") : ""}
        piecesHeading={sectionText(content, "shop", "heading", "The pieces")}
        addOnsLabel={sectionText(content, "shop", "intro", "Complete the look")}
        products={shows("shop") ? products : []}
        currency={business.currency}
        bookHref={bookHref}
        bookLabel={sectionText(content, "booking", "ctaLabel", "Book")}
        bookInNewTab={bookHref ? opensInNewTab(bookHref) : false}
        contact={contact}
        demo={demo}
      />
    </div>
  );
}
