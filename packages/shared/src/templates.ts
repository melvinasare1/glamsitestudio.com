import { SECTION_KEYS, isSectionEnabled, type SectionKey, type SiteContent } from "./site-content";

/**
 * Templates Glam Site Studios sells. Every template reads the same content
 * (./site-content); a template only chooses which sections it shows and how
 * they look.
 *
 * The `id` must match a row in the `templates` table (businesses.template has
 * a foreign key to it). `priceCents` is the one-off price of a premium
 * template, charged with Stripe Checkout and recorded in
 * public.template_purchases; 0 means free. See ./template-purchases.ts.
 */
export type TemplateTier = "single-page" | "multipage" | "premium";

export const TEMPLATE_TIER_LABEL: Record<TemplateTier, string> = {
  "single-page": "Single page",
  multipage: "Multipage",
  premium: "Premium",
};

/** Kind of business a template is designed for. "all" shows up in every filter. */
export type TemplateBusinessType = "salon" | "barber" | "nails" | "lash-brow" | "makeup" | "spa" | "all";

export type TemplateDefinition = {
  id: string;
  name: string;
  /** One line for the template gallery and the dashboard switcher. */
  tagline: string;
  /** A few sentences for the template details screen. Falls back to the tagline if unset. */
  description?: string;
  /** What this template includes, shown as a bullet list on the details screen. */
  features: string[];
  /** Sections this template shows, in page order. Brand and SEO are always used. */
  sections: SectionKey[];
  /** Business types this template is built for, for the gallery filter. */
  businessTypes: TemplateBusinessType[];
  tier: TemplateTier;
  /** One-off price in USD cents for a premium template; 0 for a free one. */
  priceCents: number;
};

// "shop" is opt-in per template (currently just salon), not part of every
// multipage template's default set -- see templateShowsSection and the
// salon entry below.
const ALL_PAGE_SECTIONS = SECTION_KEYS.filter((key) => key !== "brand" && key !== "seo" && key !== "shop");

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: "luxe",
    name: "Luxe",
    tagline: "Premium hair salon, made for textured hair.",
    description:
      "A single-page site built for premium hair salons that specialise in textured hair. Everything a client needs, services, team, gallery, reviews and booking, in one scroll, with a refined, editorial feel.",
    features: [
      "Single-page layout: no clicking between pages",
      "Large photo gallery for showcasing your work",
      "Client reviews section",
      "Online booking built in",
    ],
    // Single page: contact, hours and map share one block near the end.
    sections: ["hero", "about", "services", "team", "gallery", "reviews", "faqs", "contact", "visit", "booking"],
    businessTypes: ["salon"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "atelier",
    name: "Atelier",
    tagline: "An editorial one-page site for colour, cut and curl studios.",
    description:
      "A fashion-led single-page site for independent hair salons of every texture. One bold brand colour carries the page, your work leads, and the price menu is built to be read on a phone: each category gets its own colour as clients switch between them. Booking is one tap from every screen.",
    features: [
      "Campaign-style opening with your best photo",
      "Signature services, then a full price menu by category",
      "Curated gallery, team with specialities, client reviews",
      "Booking bar that follows clients on their phone",
    ],
    sections: ["hero", "services", "about", "team", "gallery", "reviews", "booking", "faqs", "visit", "contact"],
    businessTypes: ["salon"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "exhibit",
    name: "Exhibit",
    tagline: "Your work, hung like a gallery show.",
    description:
      "A one-page site for contemporary hair studios that treat every cut as a piece of work. Big grotesk type on a gallery-white wall, your services hung on one line with their wall labels, and a price list laid out like an exhibition room sheet. One bold show colour carries every Book button.",
    features: [
      "Oversized opening with your best photo and a live 'open today' label",
      "Services hung as works, then a price list you browse by room",
      "Exhibition-style gallery with a full-screen viewer",
      "Team, client words, visit details and booking one tap away",
    ],
    sections: ["hero", "services", "about", "gallery", "team", "reviews", "faqs", "visit", "contact", "booking"],
    businessTypes: ["salon", "barber"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "lido",
    name: "Lido",
    tagline: "A warm, characterful site for an independent neighbourhood salon.",
    description:
      "A friendly one-page site for independent hair salons with a story to tell. It opens like a shopfront: your name painted on a butter-yellow sign above your best photos. Warm cream pages, a soft serif and big photography carry the rest, with a café-style price menu, a swipeable gallery of your work and booking one tap away.",
    features: [
      "Shopfront opening with your name painted large and an 'open today' line",
      "Signature services, then a café-style price menu by category",
      "Swipeable gallery of your work with a full-screen viewer",
      "Team, client words, FAQs, a map and booking one tap away",
    ],
    sections: ["hero", "about", "services", "gallery", "team", "reviews", "faqs", "visit", "contact", "booking"],
    businessTypes: ["salon"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "curl-assembly",
    name: "Curl Assembly",
    tagline: "A curl and textured-hair salon, laid out like a city culture magazine.",
    description:
      "A one-page site for independent curl, coil and wave specialists. The page reads like an issue of a neighborhood magazine: your name set as the nameplate on the cover, your story as the editor's letter, your work in photo spreads, and your prices as a clear field guide that's easy to scan on a phone. Booking is in the header the whole way down.",
    features: [
      "Magazine cover with your name as the nameplate and an 'in this issue' contents",
      "Your work in magazine photo spreads with varied crops",
      "Services and prices as a field guide, every category on one scroll",
      "Team, client letters, Q&A, listings with hours and map, and booking one tap away",
    ],
    sections: ["hero", "about", "gallery", "services", "team", "reviews", "faqs", "visit", "contact", "booking"],
    businessTypes: ["salon"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "sundown-club",
    name: "Sundown Club",
    tagline: "A sunny nail studio site with the charm of a 1960s swim club.",
    description:
      "A cheerful one-page site for independent nail salons and nail art studios. It opens like a desert resort: your headline on a big sun-yellow sign under a striped cabana awning, with a directory that points clients to the menu, the crew and today's hours. Services read as a playful club menu with clear prices, your work hangs as a rack of postcards, and booking is one tap away the whole way down.",
    features: [
      "Resort-sign opening with a directory to your menu, team and today's hours",
      "Services and prices as a clear club menu, one board per category",
      "Your nail work as a rack of postcards, swipeable on phones",
      "Team, guest reviews, club rules (FAQs), a map and booking one tap away",
    ],
    sections: ["hero", "services", "about", "gallery", "team", "reviews", "faqs", "visit", "contact", "booking"],
    businessTypes: ["nails"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "color-study",
    name: "Color Study",
    tagline: "A color salon site built from pigment, overlap and real hair.",
    description:
      "A vivid one-page site for hair salons that specialize in custom color, blonding and corrective work. It looks like a colorist's mixing bench: translucent sheets of your brand colors overlap your best photos and mix where they meet. Your work leads, then a clear consultation menu gives every category its own sheet of color, with prices, times and a Book link on every service.",
    features: [
      "Opening photo layered with sheets of your own brand colors",
      "Portfolio of close hair details in varied, deliberate crops",
      "Consultation menu by category, with a rail that keeps clients' place on a phone",
      "Team, upkeep questions, client reviews, a map and booking one tap away",
    ],
    sections: ["hero", "gallery", "services", "about", "team", "faqs", "reviews", "visit", "contact", "booking"],
    businessTypes: ["salon"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "side-b",
    name: "Side B",
    tagline: "A low-lit, soulful site for an independent salon with its own rhythm.",
    description:
      "A one-page site for independent hair salons that do cuts, styling and color for every texture. It feels like a late-night listening room: your best photo lit like a performance, deep plum and cream, and a set list of services where every price is on the page and easy to scan. A bar at the bottom of the screen keeps the menu and booking under your client's thumb.",
    features: [
      "Stage-lit opening where your photo melts into the dark",
      "Services and prices as a set list, with a dial that points to where you are",
      "Performance-style gallery that brings each photo up to full light",
      "Team, client words, FAQs, hours and a map, with booking always in reach",
    ],
    sections: ["hero", "services", "gallery", "about", "team", "reviews", "faqs", "visit", "contact", "booking"],
    businessTypes: ["salon"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "take-one",
    name: "Take One",
    tagline: "A cinematic one-page site for hair with personality.",
    description:
      "A one-page site for independent hair salons, framed like an independent film. Your best photo opens the page in widescreen with your headline as its title card, then the page cuts between dark and bright scenes: your story in split screen, your work on a contact sheet clients can browse, and a clear price list with every category one tap away. Booking stays in the header the whole way down.",
    features: [
      "Widescreen opening shot with your headline as the title card",
      "Your work as a contact sheet: pick a frame to see it large",
      "Services, times and prices on one clear sheet, with a category bar that follows along",
      "Team credits, client words, FAQs, hours, a map and booking one tap away",
    ],
    sections: ["hero", "about", "gallery", "services", "team", "reviews", "faqs", "visit", "contact", "booking"],
    businessTypes: ["salon"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "soft-kiln",
    name: "Soft Kiln",
    tagline: "A nail studio site with the depth and shine of hand-poured glaze.",
    description:
      "A one-page site for independent nail studios that care about shape, finish and detail. It borrows from a ceramics workshop: your main color is poured like wet glaze over your best photo, your services and prices sit on plain speckled clay where they're easy to read, and your work stands together on the shelves. Your colors do the glazing, so the page always looks like yours.",
    features: [
      "Opening photo dipped in your own brand color",
      "One long price menu, with each category's name staying in view as clients scroll",
      "Your nail work lined up on shelves, sized for phones and desktops",
      "Team with maker's marks, client reviews, FAQs, hours, a map and booking one tap away",
    ],
    sections: ["hero", "services", "gallery", "about", "team", "reviews", "faqs", "visit", "contact", "booking"],
    businessTypes: ["nails"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "fresh-pair",
    name: "Fresh Pair",
    tagline: "A nail studio site built like a custom pair: panels, stitching and your own colorway.",
    description:
      "A bold one-page site for independent nail studios known for custom sets and nail art. Curved panels in your brand colors are stitched over your best photo, and visitors can switch the whole page between four colorways. Every photo of your work gets swatches picked from the photo itself, and your price list writes a client's pick up on a label with its time, price and a Book button.",
    features: [
      "Layered opening in your colors, with four colorways visitors can switch between",
      "Your work with swatches picked automatically from each photo",
      "Clear price list with a label that carries the chosen service into booking",
      "Team, reviews, FAQs, hours, a map and a Book tab that never leaves the screen",
    ],
    sections: ["hero", "gallery", "services", "about", "team", "reviews", "faqs", "visit", "contact", "booking"],
    businessTypes: ["nails"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "petal-press",
    name: "Petal Press",
    tagline: "A nail art studio site printed like a botanical linocut.",
    description:
      "A bright one-page site for independent nail studios that love detailed, floral and hand-painted work. It looks like a printmaker's workshop: bold block-cut flowers in your two brand colors, hand-cut lettering and warm paper. Your nail photos sit in an offset repeat between printed blocks, and every service category is a seed packet with its prices and times on the back. Booking stays in the header the whole way down.",
    features: [
      "Opening headline printed over one giant flower in your brand color",
      "Your nail work laid out like a block-printed pattern",
      "Services as seed packets, with every price and time on the page",
      "Team, client words, FAQs, hours, a map and booking one tap away",
    ],
    sections: ["hero", "gallery", "about", "services", "team", "reviews", "faqs", "booking", "visit", "contact"],
    businessTypes: ["nails"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "pivot",
    name: "Pivot",
    tagline: "A nail studio site with the pace and precision of a movement studio.",
    description:
      "A confident one-page site for independent nail studios. Sweeping path lines, measured grids and a sharp three-color palette turn the page into a place in motion, while the menu stays calm, clear and easy to book from.",
    features: [
      "A bold opening with a sweeping line that carries the eye into the page",
      "Services, times and prices in a precise, easy-to-scan menu",
      "Nail work in a gallery with varied crops and useful captions",
      "Team, reviews, FAQs, visit details and booking in one page",
    ],
    sections: ["hero", "services", "gallery", "about", "team", "reviews", "faqs", "visit", "contact", "booking"],
    businessTypes: ["nails"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "platform-eight",
    name: "Platform Eight",
    tagline: "A direct, city-smart nail studio site that's as clear as a good sign.",
    description:
      "A one-page site for independent nail studios with busy clients. It borrows the clarity of transit signs: your headline on a bold black sign, one arrow, and a painted line for each service category that runs down the page and turns off at its own prices. Every price is on the page, and each service has its own arrow straight to booking.",
    features: [
      "Bold sign opening with your best photo hanging underneath",
      "Color-coded service lines, with every price and time easy to scan",
      "A booking arrow beside every service, and Book always in the header",
      "Your work on a swipeable strip, plus team, reviews, FAQs, hours and a map",
    ],
    sections: ["hero", "services", "gallery", "about", "team", "reviews", "faqs", "visit", "contact", "booking"],
    businessTypes: ["nails"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "salon",
    name: "Salon",
    tagline: "For hair salons and stylists.",
    description:
      "A full multipage site for hair salons and stylists of any size. Covers every part of the customer journey, from discovering your services to booking an appointment.",
    features: [
      "Every section: services, team, gallery, FAQs and more",
      "Works for one stylist or a full team",
      "Online booking built in",
      "Optional shop section with 3D wig try-on",
    ],
    // Only template with the retail shop section for now -- see ALL_PAGE_SECTIONS.
    sections: ["hero", "about", "services", "shop", "team", "gallery", "reviews", "faqs", "visit", "contact", "booking"],
    businessTypes: ["salon", "nails", "lash-brow", "makeup"],
    tier: "multipage",
    priceCents: 0,
  },
  {
    id: "heavenly-massage",
    name: "Heavenly Massage",
    tagline: "A calming, premium website for massage and wellness studios.",
    description:
      "A warm, restorative one-page website for massage therapists and wellness studios. Showcase treatments, explain your approach, share client reviews and make appointments easy to book.",
    features: [
      "Treatment highlights and a clear service menu",
      "A calm, editorial design with spa-inspired photography",
      "Client testimonials, FAQs and opening hours",
      "Online booking built into the website",
    ],
    sections: ["hero", "services", "about", "reviews", "visit", "faqs", "booking", "contact"],
    businessTypes: ["spa"],
    tier: "single-page",
    priceCents: 0,
  },
  {
    id: "hair-studio",
    name: "Hair Studio",
    tagline: "A full-screen try-on shop for wigs.",
    description:
      "For salons that sell wigs. The whole page is the shop: your wigs stand on a turning ring, each worn by a real person in its product photo. Clients turn through them, add care products to complete the look and check out. Wigs with a 3D model can also be viewed in 3D. Booking and contact stay one click away.",
    features: [
      "Your wigs on a turning ring, worn by real people",
      "AI turns your wig photos into models wearing them, with a 360° spin",
      "$5 of AI credit included to create your first looks",
      "Complete-the-look panel with your other products",
      "Basket and secure checkout to your own Stripe account",
    ],
    // The page is the shop. Hero supplies the heading and intro over the
    // try-on stage; booking and contact are header links, not scrolled sections.
    sections: ["hero", "shop", "booking", "contact"],
    businessTypes: ["salon", "lash-brow"],
    tier: "premium",
    priceCents: 6000,
  },
  {
    id: "barber",
    name: "Barber",
    tagline: "For barbershops and men's grooming.",
    description:
      "A full multipage site built for barbershops and men's grooming businesses, with the same full set of sections as Salon, styled for a barbershop feel.",
    features: [
      "Every section: services, team, gallery, FAQs and more",
      "Styling suited to barbershops and men's grooming",
      "Online booking built in",
    ],
    sections: ALL_PAGE_SECTIONS,
    businessTypes: ["barber"],
    tier: "multipage",
    priceCents: 0,
  },
];

/**
 * The templates on sale: the only ones the home page shows, new sites start
 * on, and owners can switch to. The rest stay in TEMPLATES so existing sites
 * and /demo pages keep working.
 */
export const LAUNCH_TEMPLATE_IDS = ["atelier", "exhibit", "lido"] as const;

export const DEFAULT_TEMPLATE_ID: string = LAUNCH_TEMPLATE_IDS[0];

export function isLaunchTemplateId(value: unknown): value is string {
  return typeof value === "string" && (LAUNCH_TEMPLATE_IDS as readonly string[]).includes(value);
}

/**
 * Templates owners can pick in the dashboard: the launch templates plus
 * extras not shown on the home page (apps/web's marketing pages keep their
 * own list). New sites still start on a launch template.
 *
 * Hair Studio is left out until it is finished; sites already on it keep it
 * (the dashboard always allows a site's current template).
 */
export const DASHBOARD_TEMPLATE_IDS = [...LAUNCH_TEMPLATE_IDS, "curl-assembly", "sundown-club", "side-b", "heavenly-massage"] as const;

export function isDashboardTemplateId(value: unknown): value is string {
  return typeof value === "string" && (DASHBOARD_TEMPLATE_IDS as readonly string[]).includes(value);
}

/** A launch template at random, for a brand-new site. */
export function randomLaunchTemplateId(): string {
  return LAUNCH_TEMPLATE_IDS[Math.floor(Math.random() * LAUNCH_TEMPLATE_IDS.length)];
}

export function getTemplate(id: string | null | undefined): TemplateDefinition {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}

/** True for a premium template that has to be bought before a site can use it. */
export function isPaidTemplate(id: string): boolean {
  return getTemplate(id).id === id && getTemplate(id).priceCents > 0;
}

export function isTemplateId(value: unknown): value is string {
  return typeof value === "string" && TEMPLATES.some((template) => template.id === value);
}

export function templateShowsSection(templateId: string, key: SectionKey): boolean {
  if (key === "brand" || key === "seo") return true;
  return getTemplate(templateId).sections.includes(key);
}

/** Sections to render, in the template's order: supported by the template and not switched off. */
export function visibleSections(templateId: string, content: SiteContent): SectionKey[] {
  return getTemplate(templateId).sections.filter((key) => isSectionEnabled(content, key));
}
