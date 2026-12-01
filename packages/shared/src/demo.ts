/**
 * Demo businesses for template previews (/demo/{template}). Realistic enough
 * that a salon owner can picture their own site, never tied to a database row.
 */
import { parseSiteContent, type SiteContent } from "./site-content";
import { getTemplate } from "./templates";
import type { Business, OpeningHours, Product, ProductDetail, Service, ServiceCategory, SiteData, StaffMember, Weekday } from "./types";

const DEMO_ID = "00000000-0000-0000-0000-000000000000";

function demoBusiness(templateId: string, name: string, content: SiteContent): Business {
  return {
    id: DEMO_ID,
    ownerId: DEMO_ID,
    name,
    slug: "demo",
    templateId,
    status: "live",
    previewToken: "",
    customDomain: null,
    customDomainVerified: false,
    email: "hello@example.com",
    phone: "020 7946 0123",
    address: { line1: "12 Park Road", line2: "", city: "London", postcode: "N8 8TE", country: "GB" },
    timezone: "Europe/London",
    currency: "GBP",
    taxRatePercent: null,
    policiesText: null,
    termsText: null,
    referralRewardCents: null,
    bookingMode: "link",
    bookingUrl: "#book",
    content,
    publishedAt: null,
    createdAt: "",
    updatedAt: "",
  };
}

function category(id: string, name: string, position: number): ServiceCategory {
  return { id, businessId: DEMO_ID, name, position };
}

function service(
  id: string,
  categoryId: string,
  name: string,
  durationMinutes: number,
  priceCents: number | null,
  position: number,
  extra: Partial<Service> = {}
): Service {
  return {
    id,
    businessId: DEMO_ID,
    categoryId,
    name,
    description: "",
    durationMinutes,
    priceCents,
    priceIsFrom: false,
    imageUrl: "",
    bufferMinutes: 0,
    depositCents: null,
    isVisible: true,
    isBookable: true,
    position,
    ...extra,
  };
}

function person(id: string, name: string, role: string, bio: string, position: number): StaffMember {
  return {
    id,
    businessId: DEMO_ID,
    name,
    role,
    bio,
    photoUrl: "",
    isVisible: true,
    isBookable: true,
    position,
    serviceIds: [],
  };
}

function product(
  id: string,
  name: string,
  priceCents: number,
  position: number,
  extra: Partial<Product> = {}
): Product {
  return {
    id,
    businessId: DEMO_ID,
    name,
    description: "",
    category: "",
    priceCents,
    currency: "GBP",
    thumbnailUrl: "",
    modelUrl: null,
    spinFrames: [],
    details: [],
    isActive: true,
    position,
    createdAt: "",
    updatedAt: "",
    ...extra,
  };
}

function weekHours(open: string, close: string, days: Weekday[]): OpeningHours[] {
  return days.map((weekday) => ({
    id: `${DEMO_ID}-${weekday}`,
    businessId: DEMO_ID,
    weekday,
    opensAt: open,
    closesAt: close,
  }));
}

function luxeDemo(): SiteData {
  const content: SiteContent = {
    brand: { primaryColor: "#2a1e16", accentColor: "#d4af7c", font: "elegant" },
    hero: {
      tagline: "Premium hair salon · London",
      headline: "Healthy hair, confident you",
      subheadline: "Silk presses, braids, colour, wigs and more. Expert care for textured hair.",
      image: "/templates/luxe/hero.webp",
      ctaLabel: "Book now",
    },
    about: {
      heading: "More than a salon",
      image: "/templates/luxe/about.webp",
      body:
        "Luxe Hair Studio is a London salon specialising in textured hair. We create beautiful, healthy hair through expert technique, quality products and a premium salon experience, so you leave feeling like the best version of yourself.",
    },
    services: { heading: "Price list", intro: "Prices include a consultation. Longer or thicker hair may cost more." },
    team: { heading: "Meet the team" },
    gallery: { heading: "Our work", images: [] },
    reviews: {
      heading: "Real results, real people",
      items: [
        {
          quote: "The best salon in London! My silk press always looks amazing and lasts for weeks.",
          name: "Jessica R.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "Professional, friendly and incredible results. I always leave feeling so confident.",
          name: "Monique T.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "Amazing braids and such a beautiful salon. Highly recommend Luxe!",
          name: "Danielle K.",
          source: "Instagram",
          rating: "5",
        },
      ],
    },
    faqs: {
      heading: "Your questions answered",
      items: [
        {
          question: "How do I book an appointment?",
          answer: "Tap any Book now button to choose your service and a time that suits you.",
        },
        {
          question: "What hair types do you work with?",
          answer: "All of them. We specialise in natural, relaxed and textured hair, from 3A to 4C.",
        },
        {
          question: "Do you provide hair for braids and wigs?",
          answer: "Yes. Braiding hair is included in our braid prices. Wig units can be bought in salon or you can bring your own.",
        },
        {
          question: "What is your cancellation policy?",
          answer: "Please give us 48 hours' notice to cancel or move your appointment. Late cancellations may lose their deposit.",
        },
      ],
    },
    visit: { heading: "Visit us", directions: "Five minutes from Seven Sisters station.", showMap: true },
    contact: {
      heading: "Get in touch",
      showForm: false,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
      facebook: "https://facebook.com/",
      whatsapp: "+44 7700 900123",
    },
    booking: {
      heading: "Ready for your next look?",
      body: "Book your appointment today and experience the Luxe difference.",
      ctaLabel: "Book now",
    },
    seo: { description: "Premium hair salon in London for textured hair: silk presses, braids, colour and wigs." },
  };
  const data: SiteData = {
    business: demoBusiness("luxe", "Luxe Hair Studio", content),
    categories: [
      category("c1", "Styling", 0),
      category("c2", "Braids", 1),
      category("c3", "Colour", 2),
      category("c4", "Wigs & installs", 3),
      category("c5", "Treatments", 4),
    ],
    services: [
      service("s1", "c1", "Silk press", 90, 6500, 0),
      service("s2", "c1", "Wash & blow dry", 60, 4000, 1),
      service("s3", "c2", "Knotless braids", 240, 12000, 0, { priceIsFrom: true }),
      service("s4", "c2", "Box braids", 240, 11000, 1, { priceIsFrom: true }),
      service("s5", "c3", "Full colour", 120, 9500, 0, { priceIsFrom: true }),
      service("s6", "c4", "Wig install", 120, 8500, 0),
      service("s7", "c5", "Deep conditioning treatment", 30, 3000, 0),
    ],
    staff: [
      person("p1", "Ama", "Founder & stylist", "Passionate about healthy hair and creating styles that make you feel confident.", 0),
      person("p2", "Esi", "Braider", "Specialising in knotless braids, protective styles and natural hair care.", 1),
      person("p3", "Nia", "Colourist", "Expert in colour, custom treatments and hair transformations.", 2),
    ],
    hours: [...weekHours("09:00", "19:00", [1, 2, 3, 4]), ...weekHours("09:00", "17:00", [5])],
    products: [],
  };
  data.business.address = { line1: "123 High Road", line2: "", city: "London", postcode: "N15 4AB", country: "GB" };
  data.business.email = "hello@luxehair.example";
  return data;
}

function salonDemo(): SiteData {
  const content: SiteContent = {
    brand: { primaryColor: "#17140f", accentColor: "#c1502e", font: "modern" },
    hero: {
      tagline: "Hair salon · Crouch End, London",
      headline: "Healthy hair, beautifully done",
      subheadline: "Colour, cuts and silk presses in the heart of Crouch End.",
      image: "/templates/salon/hero.jpg",
      ctaLabel: "Book an appointment",
    },
    about: {
      heading: "A calm space for great hair",
      body:
        "We opened Maison Bloom in 2019 to give North London a salon that takes time over every client. Our stylists specialise in natural and textured hair, lived-in colour and cuts that grow out well.",
      image: "/templates/salon/about.jpg",
    },
    services: { heading: "Services & prices", intro: "Every appointment starts with a consultation." },
    shop: { heading: "Shop", intro: "Take the salon home with you, or try a wig on before you buy." },
    team: { heading: "Meet the team" },
    gallery: {
      heading: "Recent work",
      images: [
        { image: "/templates/salon/gallery-1.jpg", caption: "Full head colour" },
        { image: "/templates/salon/gallery-2.jpg", caption: "Balayage finish" },
        { image: "/templates/salon/gallery-3.jpg", caption: "Protective styling" },
        { image: "/templates/salon/gallery-4.jpg", caption: "Precision cut" },
        { image: "/templates/salon/gallery-5.jpg", caption: "Colour & gloss" },
      ],
    },
    reviews: {
      heading: "Kind words",
      items: [
        { quote: "Best silk press I've ever had. It lasted two weeks.", name: "Amara O.", source: "Google" },
        { quote: "Finally a salon that knows curly hair. Booking again already.", name: "Leah M.", source: "Instagram" },
        { quote: "Warm, relaxed and my colour is exactly what I asked for.", name: "Sophie T.", source: "Google" },
      ],
    },
    faqs: {
      heading: "Good to know",
      items: [
        { question: "Do I need a patch test?", answer: "Yes, for any colour service, at least 48 hours before your appointment." },
        { question: "What's your cancellation policy?", answer: "Please give us 24 hours' notice so we can offer the slot to someone else." },
      ],
    },
    visit: { heading: "Visit us", directions: "Two minutes from Crouch End Broadway. Street parking nearby." },
    contact: { heading: "Get in touch", instagram: "https://instagram.com/" },
    booking: { heading: "Ready for your next appointment?", body: "Pick a time that suits you online." },
    seo: { description: "Hair salon in Crouch End, London: colour, cuts and silk presses." },
  };
  return {
    business: demoBusiness("salon", "Maison Bloom", content),
    categories: [category("c1", "Cut & style", 0), category("c2", "Colour", 1), category("c3", "Treatments", 2)],
    services: [
      service("s1", "c1", "Cut & blow dry", 60, 5500, 0),
      service("s2", "c1", "Silk press", 90, 6500, 1),
      service("s3", "c1", "Blow dry", 45, 3500, 2),
      service("s4", "c2", "Full head colour", 120, 9500, 0, { priceIsFrom: true }),
      service("s5", "c2", "Balayage", 180, 15000, 1, { priceIsFrom: true }),
      service("s6", "c3", "Olaplex treatment", 30, 2500, 0),
      service("s7", "c3", "Scalp treatment", 30, 3000, 1),
    ],
    staff: [
      person("p1", "Nadia", "Founder & colourist", "Fifteen years of colour, with a soft spot for warm brunettes.", 0),
      person("p2", "Esi", "Senior stylist", "Textured hair specialist and silk press queen.", 1),
      person("p3", "Grace", "Stylist", "Precision cuts and long-lasting blow dries.", 2),
    ],
    hours: [...weekHours("09:00", "18:00", [1, 2, 4]), ...weekHours("10:00", "20:00", [3]), ...weekHours("09:00", "17:00", [5])],
    products: [
      product("pr1", "Bob wig", 4999, 0, { category: "Wigs", modelUrl: "/models/wigs/bob/wig.glb" }),
      product("pr2", "Long wave wig", 6999, 1, { category: "Wigs", modelUrl: "/models/wigs/long-wave/wig.glb" }),
      product("pr3", "Silk press spray", 1499, 2, { category: "Hair care" }),
    ],
  };
}

function barberDemo(): SiteData {
  const content: SiteContent = {
    brand: { primaryColor: "#111111", accentColor: "#e9e4dc", font: "modern" },
    hero: {
      headline: "Sharp cuts. No fuss.",
      subheadline: "Skin fades, beard trims and hot towel shaves on Holloway Road.",
      ctaLabel: "Book a chair",
    },
    about: {
      heading: "Proper barbering",
      body: "Three chairs, good music and barbers who've been doing this for over a decade. Walk-ins welcome when we've got space.",
    },
    services: { heading: "Price list" },
    team: { heading: "The barbers" },
    gallery: { heading: "Fresh cuts", images: [] },
    reviews: {
      heading: "What clients say",
      items: [
        { quote: "Cleanest fade in North London.", name: "Jordan K.", source: "Google" },
        { quote: "In and out in 30 minutes, every time.", name: "Marcus D.", source: "Google" },
      ],
    },
    faqs: { heading: "FAQs", items: [{ question: "Do you take walk-ins?", answer: "Yes, when a chair's free. Booking guarantees your slot." }] },
    visit: { heading: "Find us" },
    contact: { heading: "Contact", instagram: "https://instagram.com/" },
    booking: { heading: "Need a trim?", body: "Book your slot in under a minute." },
    seo: { description: "Barbershop on Holloway Road, London: fades, beard trims and hot towel shaves." },
  };
  return {
    business: demoBusiness("barber", "North Cut Barbers", content),
    categories: [category("c1", "Haircuts", 0), category("c2", "Beard & shave", 1)],
    services: [
      service("s1", "c1", "Skin fade", 45, 2500, 0),
      service("s2", "c1", "Scissor cut", 45, 2800, 1),
      service("s3", "c1", "Kids cut (under 12)", 30, 1800, 2),
      service("s4", "c2", "Beard trim & line-up", 20, 1500, 0),
      service("s5", "c2", "Hot towel shave", 30, 2200, 1),
      service("s6", "c2", "Cut & beard combo", 60, 3500, 2),
    ],
    staff: [
      person("p1", "Dee", "Owner", "Twelve years behind the chair.", 0),
      person("p2", "Kofi", "Barber", "Fades and designs.", 1),
    ],
    hours: [...weekHours("09:00", "19:00", [0, 1, 2, 3, 4]), ...weekHours("08:00", "18:00", [5]), ...weekHours("10:00", "16:00", [6])],
    products: [],
  };
}

function heavenlyMassageDemo(): SiteData {
  const content: SiteContent = {
    brand: { primaryColor: "#304321", accentColor: "#fbf5ef", font: "elegant" },
    hero: {
      tagline: "Massage · Wellness · Recovery",
      headline: "Relax, restore and rebalance.",
      subheadline: "Professional massage treatments in a calm, private space, tailored to help you unwind, relieve tension and feel your best.",
      image: "/templates/heavenly-massage/hero.webp",
      mobileImage: "/templates/heavenly-massage/hero-mobile.webp",
      secondaryImage: "/templates/heavenly-massage/hero-secondary.webp",
      ctaLabel: "Book appointment",
    },
    about: {
      heading: "A space for total relaxation.",
      body: "Heavenly Massage is a welcoming space to slow down and reconnect with yourself. Our personalised treatments are designed to ease everyday tension, encourage deep relaxation and help you leave feeling renewed.",
      image: "/templates/heavenly-massage/hero.webp",
      secondaryImage: "/templates/heavenly-massage/hero-secondary.webp",
    },
    services: {
      heading: "Treatment menu",
      intro: "Thoughtful treatments for rest, recovery and everyday wellbeing. Choose the experience that feels right for you.",
    },
    reviews: {
      heading: "What our clients say",
      items: [
        { quote: "The best massage I've had in years. So relaxing and professional.", name: "Amara K.", source: "Google", rating: "5" },
        { quote: "A peaceful and calming experience from start to finish. I left feeling completely refreshed.", name: "Daniel T.", source: "Google", rating: "5" },
        { quote: "A lovely atmosphere, friendly team and treatments that really make a difference.", name: "Michelle A.", source: "Google", rating: "5" },
      ],
    },
    visit: {
      heading: "Opening hours",
      directions: "Appointments are available throughout the week. Please book ahead to secure your preferred time.",
      showMap: true,
    },
    faqs: {
      heading: "Common questions",
      items: [
        { question: "What should I wear during my massage?", answer: "Wear whatever feels comfortable when you arrive. Your therapist will explain how to get settled and will ensure you are appropriately covered throughout your treatment." },
        { question: "How early should I arrive?", answer: "Please arrive around 10 minutes before your appointment so you have time to settle in and discuss any preferences with your therapist." },
        { question: "Can I choose the pressure?", answer: "Absolutely. Let your therapist know what feels comfortable, and you can ask for the pressure to be adjusted at any point." },
        { question: "What is your cancellation policy?", answer: "Please give at least 24 hours' notice if you need to cancel or reschedule. Your business can update this policy in its booking settings." },
      ],
    },
    booking: {
      heading: "Ready to unwind?",
      body: "Book your treatment today and give yourself a little time to feel your best.",
      ctaLabel: "Book appointment",
    },
    contact: {
      heading: "Get in touch",
      intro: "Have a question before booking? Send us a message and we'll be happy to help.",
      showForm: true,
    },
    seo: {
      description: "Discover personalised massage treatments at Heavenly Massage. Relax, restore and rebalance in a calm, welcoming space.",
    },
  };

  const data: SiteData = {
    business: demoBusiness("heavenly-massage", "Heavenly Massage", content),
    categories: [
      category("hm-c1", "Massage", 0),
      category("hm-c2", "Specialist Treatments", 1),
      category("hm-c3", "Wellness Packages", 2),
    ],
    services: [
      service("hm-s1", "hm-c1", "Relaxation Massage", 60, 6000, 0, { description: "A calming, full-body massage to ease tension and promote relaxation." }),
      service("hm-s2", "hm-c1", "Deep Tissue Massage", 60, 7000, 1, { description: "Focused pressure to relieve muscle tension and stiffness." }),
      service("hm-s3", "hm-c1", "Aromatherapy Massage", 60, 6500, 2, { description: "A soothing massage using essential oils to relax the mind and body." }),
      service("hm-s4", "hm-c2", "Hot Stone Massage", 75, 8500, 0, { description: "Warm stones and flowing massage techniques to soothe tired muscles." }),
      service("hm-s5", "hm-c2", "Pregnancy Massage", 60, 7500, 1, { description: "A gentle treatment adapted for comfort during pregnancy." }),
      service("hm-s6", "hm-c3", "Rest & Restore Ritual", 90, 11000, 0, { description: "A longer restorative experience combining massage and quiet time." }),
    ],
    staff: [],
    hours: [
      ...weekHours("09:00", "20:00", [0, 1, 2, 3, 4]),
      ...weekHours("10:00", "18:00", [5]),
      ...weekHours("10:00", "16:00", [6]),
    ],
    products: [],
  };
  data.business.email = "hello@heavenlymassage.example";
  return data;
}

function hairStudioDemo(): SiteData {
  const content: SiteContent = {
    brand: { primaryColor: "#1c1714", accentColor: "#efe9e1", font: "elegant" },
    hero: {
      tagline: "Free UK delivery on every wig · Try before you buy",
      headline: "Find your look.",
      subheadline: "Five wigs, worn and ready. Turn the ring to find yours.",
    },
    shop: { heading: "The pieces", intro: "Complete the look" },
    booking: { heading: "Want it fitted?", body: "Book a wig fitting and we'll cut and style it to you.", ctaLabel: "Book a fitting" },
    contact: { heading: "Get in touch", instagram: "https://instagram.com/" },
    seo: { description: "Wigs to see on before you buy, from Crown & Co, London." },
  };
  // Demo photos: AI-generated pictures of fictional women, cut out of their
  // background (apps/web/scripts/prepare-look-photos.swift). Each wig has a
  // portrait for the ring and 8 turnaround frames for its 360° spin.
  // docs/hair-studio-demo-photos.md has the prompts.
  const dir = "/templates/hair-studio";
  const spin = (slug: string) => Array.from({ length: 8 }, (_, i) => `${dir}/${slug}/spin-${i}.png`);
  const specs = (...rows: [string, string][]) => rows.map(([label, value]) => ({ label, value }));
  const wig = (id: string, name: string, priceCents: number, position: number, slug: string, description: string, details: ProductDetail[]) =>
    product(id, name, priceCents, position, {
      category: "Wigs",
      thumbnailUrl: `${dir}/${slug}/look.png`,
      spinFrames: spin(slug),
      description,
      details,
    });
  return {
    business: demoBusiness("hair-studio", "Crown & Co", content),
    categories: [category("c1", "Fittings", 0)],
    services: [service("s1", "c1", "Wig fitting & style", 60, 4500, 0)],
    staff: [],
    hours: [...weekHours("10:00", "18:00", [1, 2, 3, 4, 5]), ...weekHours("10:00", "16:00", [6])],
    products: [
      wig("hs1", "Sleek bob", 12900, 0, "bob", "Jaw-length, blunt cut, 100% human hair.", specs(["Length", "10 inches"], ["Texture", "Silky straight"], ["Lace", "HD 13×4 front"], ["Density", "180%"], ["Cap size", "Medium, adjustable"])),
      wig("hs2", "Long body wave", 18900, 1, "long-wave", "Soft, loose waves that hold their shape.", specs(["Length", "24 inches"], ["Texture", "Body wave"], ["Lace", "HD 13×6 front"], ["Density", "200%"], ["Cap size", "Medium, adjustable"])),
      wig("hs3", "Honey pixie", 9900, 2, "pixie", "Cropped and textured with a side-swept fringe.", specs(["Length", "4 inches"], ["Texture", "Textured pixie"], ["Colour", "Honey blonde"], ["Lace", "Closure 4×4"], ["Cap size", "Medium, adjustable"])),
      wig("hs4", "Kinky afro", 14900, 3, "afro", "Full, rounded volume in natural 4C texture.", specs(["Length", "12 inches"], ["Texture", "4C kinky curly"], ["Lace", "Glueless 5×5"], ["Density", "250%"], ["Cap size", "Medium, adjustable"])),
      wig("hs5", "Knotless braids", 16900, 4, "braids", "Waist-length, lightweight and pre-styled.", specs(["Length", "30 inches"], ["Style", "Knotless box braids"], ["Lace", "Full lace"], ["Weight", "Lightweight"], ["Cap size", "Medium, adjustable"])),
      product("hs6", "Silk scarf", 2400, 5, { category: "Accessories", thumbnailUrl: `${dir}/scarf.png`, description: "Protects your wig overnight." }),
      product("hs7", "Wig shampoo", 1600, 6, { category: "Hair care", thumbnailUrl: `${dir}/shampoo.png`, description: "Sulphate-free, gentle on fibres." }),
      product("hs8", "Lace tint spray", 1200, 7, { category: "Hair care", thumbnailUrl: `${dir}/lace-tint.png`, description: "Blends the lace to your skin." }),
    ],
  };
}

const DEMOS: Record<string, () => SiteData> = {
  luxe: luxeDemo,
  salon: salonDemo,
  "hair-studio": hairStudioDemo,
  barber: barberDemo,
  "heavenly-massage": heavenlyMassageDemo,
};

/** Demo site for a template; templates without their own demo borrow the salon one. */
export function demoSiteData(templateId: string): SiteData {
  const id = getTemplate(templateId).id;
  const data = (DEMOS[id] ?? salonDemo)();
  return { ...data, business: { ...data.business, templateId: id } };
}

/**
 * A template's demo content, safe to seed onto a real business's own site
 * when they pick that template on an otherwise-untouched site (see
 * apps/dashboard/.../website/actions.ts saveTemplate). Strips the demo's
 * fabricated reviews and social links -- real customer testimonials and
 * contact channels, not placeholder copy an owner is expected to replace --
 * so nobody ends up publishing fake ones under their own business's name
 * just because they never got around to editing that section.
 */
export function seedableContent(templateId: string): SiteContent {
  const content = parseSiteContent(demoSiteData(templateId).business.content);
  if (content.reviews) content.reviews = { ...content.reviews, items: [] };
  if (content.contact) {
    const contact = { ...content.contact };
    delete contact.instagram;
    delete contact.tiktok;
    delete contact.facebook;
    delete contact.whatsapp;
    content.contact = contact;
  }
  return content;
}
