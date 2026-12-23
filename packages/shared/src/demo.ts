/**
 * Demo businesses for template previews (/demo/{template}). Realistic enough
 * that a salon owner can picture their own site, never tied to a database row.
 */
import { DEMO_SLUG } from "./domain";
import type { SiteContent } from "./site-content";
import { fillFromTemplate, templateContent } from "./template-images";
import { getTemplate } from "./templates";
import type { Business, OpeningHours, Product, ProductDetail, Service, ServiceCategory, SiteData, StaffMember, Weekday } from "./types";

const DEMO_ID = "00000000-0000-0000-0000-000000000000";

function demoBusiness(templateId: string, name: string, content: SiteContent): Business {
  return {
    id: DEMO_ID,
    ownerId: DEMO_ID,
    name,
    slug: DEMO_SLUG,
    templateId,
    status: "live",
    previewToken: "",
    customDomain: null,
    customDomainVerified: false,
    email: "hello@example.com",
    phone: "020 7946 0123",
    address: { line1: "12 Park Road", line2: "", city: "London", postcode: "N8 8TE", country: "GB" },
    timezone: "Europe/London",
    currency: "USD",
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
    currency: "USD",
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
    brand: { primaryColor: "#e3a55a", accentColor: "#ebe2d5", font: "elegant" },
    hero: {
      tagline: "Massage · Wellness · Recovery",
      headline: "An hour that is only yours.",
      subheadline: "Professional massage treatments in a calm, private space, tailored to help you unwind, relieve tension and feel your best.",
      image: "/templates/heavenly-massage/room.jpg",
      ctaLabel: "Book appointment",
    },
    about: {
      heading: "A space for total relaxation.",
      body: "Heavenly Massage is a welcoming space to slow down and reconnect with yourself. Our personalised treatments are designed to ease everyday tension, encourage deep relaxation and help you leave feeling renewed.",
      image: "/templates/heavenly-massage/room-evening.jpg",
      facts: [
        { value: "3", label: "quiet treatment rooms" },
        { value: "90 min", label: "for our longest ritual" },
        { value: "24 hrs", label: "notice to move a booking" },
      ],
    },
    services: {
      heading: "Treatment menu",
      intro: "Thoughtful treatments for rest, recovery and everyday wellbeing. Choose the experience that feels right for you.",
      // Demo photos: two AI-generated rooms cropped from the original hero
      // images, and free-licence Unsplash photos.
      highlights: [
        { title: "Relaxation Massage", image: "/templates/heavenly-massage/hero-mobile.webp" },
        { title: "Deep Tissue Massage", image: "https://images.unsplash.com/photo-1741522509438-a120c0bb5e88?auto=format&fit=crop&w=1200&q=80" },
        { title: "Hot Stone Massage", image: "https://images.unsplash.com/photo-1696841212541-449ca29397cc?auto=format&fit=crop&w=1200&q=80" },
        { title: "Aromatherapy Massage", image: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=80" },
      ],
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
      heading: "Visit us",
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
      description: "Personalised massage treatments in a calm, candlelit space in north London, from relaxation and deep tissue to hot stone.",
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
  // background (apps/web/scripts/prepare-look-photos.py). Each wig has a
  // portrait for the ring and 8 turnaround frames for its 360° spin.
  // docs/hair-studio-demo-photos.md has the prompts.
  const dir = "/templates/hair-studio";
  const spin = (slug: string) => Array.from({ length: 8 }, (_, i) => `${dir}/${slug}/spin-${i}.webp`);
  const specs = (...rows: [string, string][]) => rows.map(([label, value]) => ({ label, value }));
  const wig = (id: string, name: string, priceCents: number, position: number, slug: string, description: string, details: ProductDetail[]) =>
    product(id, name, priceCents, position, {
      category: "Wigs",
      thumbnailUrl: `${dir}/${slug}/look.webp`,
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
      product("hs6", "Silk scarf", 2400, 5, { category: "Accessories", thumbnailUrl: `${dir}/scarf.webp`, description: "Protects your wig overnight." }),
      product("hs7", "Wig shampoo", 1600, 6, { category: "Hair care", thumbnailUrl: `${dir}/shampoo.webp`, description: "Sulphate-free, gentle on fibres." }),
      product("hs8", "Lace tint spray", 1200, 7, { category: "Hair care", thumbnailUrl: `${dir}/lace-tint.webp`, description: "Blends the lace to your skin." }),
    ],
  };
}

/**
 * Atelier demo: "Carmine", a fictional color, cut and curl studio. Photos
 * are free-licence Unsplash images (Unsplash License: commercial use, no
 * attribution required; Unsplash+ images excluded) served from Unsplash's
 * CDN. The facts and reviews are invented placeholders: the template labels
 * them as samples wherever they show.
 */
function atelierDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#9a1628", accentColor: "#ead9d3", font: "elegant", footerColor: "#1a0f10" },
    hero: {
      tagline: "Color, cut & curl studio · Bed-Stuy, Brooklyn",
      headline: "Color, cuts and curls for every texture.",
      subheadline:
        "Four stylists for blondes, brunettes, coils and copper. Every appointment starts with a proper consultation.",
      image: photo("1709810529099-0ce6102692df"),
      ctaLabel: "Book an appointment",
    },
    about: {
      heading: "Small on purpose",
      body:
        "We opened Carmine in 2014 with three chairs and one rule: nobody leaves with hair that only works on the day.\n\n" +
        "Between the four of us we cover every texture, from fine blonde to 4C coils. We cut curls dry, color with bond-builders as standard, and tell you honestly when a look needs two sessions rather than one.\n\n" +
        "Expect a real consultation, a coffee from the café next door, and a finish you can recreate at home. We'll show you how.",
      image: photo("1761839256791-6a93f89fb8b0"),
      facts: [
        { value: "Since 2014", label: "on Lewis Avenue" },
        { value: "4.9", label: "Google rating from 410 reviews" },
        { value: "Every texture", label: "for fine, wavy, curly, coily and loc'd hair" },
        { value: "Bond-builder", label: "included in every color service" },
      ],
    },
    services: {
      heading: "Services & prices",
      intro: "Prices include a consultation and finish. Longer or thicker hair may cost more; we'll confirm before we start.",
    },
    team: {
      heading: "The stylists",
      intro: "Each of us has a speciality. Book the person, or book the service and we'll match you.",
    },
    gallery: {
      heading: "Recent work",
      images: [
        { image: photo("1632765854612-9b02b6ec2b15"), caption: "Shape cut on natural 4C hair" },
        { image: photo("1605980625600-88b46abafa8d"), caption: "Ash blonde balayage, soft waves" },
        { image: photo("1558265246-e84a824bcd83"), caption: "Pinned twist for an evening event" },
        { image: photo("1577746838851-816a43ca8733"), caption: "Curl cut and define" },
        { image: photo("1516018648631-0a79b7ea609c"), caption: "Lived-in blonde" },
        { image: photo("1616104130421-6eccff73df1d"), caption: "Long curls, no heat" },
        { image: photo("1605980766335-d3a41c7332a1"), caption: "Root shadow and silver ends" },
        { image: photo("1614204424926-196a80bf0be8"), caption: "Short curly crop" },
        { image: photo("1569430548104-6ca1cda3ec41"), caption: "Long spiral curls" },
        { image: photo("1595218841793-d38b949402d2"), caption: "Golden curls, gloss finish" },
      ],
    },
    reviews: {
      heading: "In their words",
      items: [
        {
          quote:
            "I've got 4C hair and nobody had ever cut it dry before. Six weeks on, the shape is still exactly right.",
          name: "Tola A.",
          source: "Google",
          rating: "5",
        },
        {
          quote:
            "Ciara took me from box-dye black to a soft brunette balayage over two sessions, and was straight with me about why it needed two.",
          name: "Grace M.",
          source: "Google",
          rating: "5",
        },
        { quote: "My silk press survived ten days of New York humidity.", name: "Nkem O.", source: "Instagram" },
        {
          quote: "Tape-ins that actually look like my own hair. Ruth blended three shades to match.",
          name: "Sophie L.",
          source: "Google",
          rating: "5",
        },
      ],
    },
    booking: {
      heading: "Book your chair",
      body: "Choose a service, a stylist and a time in about a minute. Not sure what to book? Start with a consultation.",
      ctaLabel: "Book an appointment",
    },
    faqs: {
      heading: "Before you book",
      items: [
        {
          question: "Do I need a consultation before booking?",
          answer:
            "Not for cuts, blowouts or treatments. For extensions, color correction or a big color change, book a 30-minute consultation first so we can plan the time and price properly.",
        },
        {
          question: "Do you offer color consultations?",
          answer:
            "Yes. They take 30 minutes, include a strand test, and the fee comes off your color appointment if you book within a month.",
        },
        {
          question: "What should I do before my appointment?",
          answer:
            "Come with hair as you normally wear it so we can see how it behaves. For any color service we need a patch test at least 48 hours before; pop in any time we're open, it takes five minutes.",
        },
        {
          question: "Do you require a deposit?",
          answer:
            "Only for appointments over two hours, such as balayage and extensions. The deposit comes off your final bill.",
        },
        {
          question: "How do I reschedule?",
          answer:
            "Use the link in your confirmation email, or message us on WhatsApp. Changes are free up to 48 hours before your appointment.",
        },
        {
          question: "What is your cancellation policy?",
          answer:
            "Cancel or move your appointment at least 48 hours ahead and there's no charge. Later than that, or if you don't arrive, we keep the deposit.",
        },
        {
          question: "Where is the salon?",
          answer:
            "On Lewis Avenue in Bed-Stuy, five minutes' walk from the Kingston–Throop Avs A/C station. There's metered street parking and a bike rack outside.",
        },
      ],
    },
    visit: {
      heading: "Visit the studio",
      directions:
        "Five minutes' walk from the Kingston–Throop Avs A/C station. Step-free entrance, and the shampoo bowls are on the ground floor.",
      showMap: true,
    },
    contact: {
      heading: "Get in touch",
      intro: "Questions about a color, a quote for extensions, or just not sure what to book? Send us a message.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
      whatsapp: "+1 718 555 0142",
    },
    seo: {
      description: "Carmine is a color, cut and curl studio in Bed-Stuy, Brooklyn, for every hair texture.",
    },
  };

  const c = (id: string, name: string, position: number) => category(`at-${id}`, name, position);
  const s = (
    id: string,
    cat: string,
    name: string,
    minutes: number,
    dollars: number | null,
    position: number,
    extra: Partial<Service> = {}
  ) => service(`at-${id}`, `at-${cat}`, name, minutes, dollars == null ? null : dollars * 100, position, extra);

  const data: SiteData = {
    business: demoBusiness("atelier", "Carmine", content),
    categories: [
      c("cut", "Cut & style", 0),
      c("color", "Color", 1),
      c("blonde", "Balayage & blonde", 2),
      c("curl", "Curls & texture", 3),
      c("ext", "Extensions", 4),
      c("care", "Treatments", 5),
    ],
    services: [
      s("cut1", "cut", "Restyle cut & finish", 75, 85, 0, {
        description: "A new shape, planned around how your hair grows and how you style it day to day.",
        imageUrl: photo("1700760934268-8aa0ef52ce0a"),
      }),
      s("cut2", "cut", "Cut & blowout", 60, 65, 1, { description: "Keep your shape in line." }),
      s("cut3", "cut", "Blowout", 45, 40, 2),
      s("cut4", "cut", "Silk press", 90, 75, 3, { priceIsFrom: true, description: "Heat-protected, wrapped and pressed for movement." }),
      s("cut5", "cut", "Bang trim", 15, 12, 4, { description: "Between cuts, for existing clients." }),
      s("col1", "color", "Root color", 90, 75, 0),
      s("col2", "color", "Full head color", 120, 110, 1, {
        priceIsFrom: true,
        description: "One rich, even shade from root to tip, with a bond-builder and gloss.",
        imageUrl: photo("1638064432604-8da1fc75de09"),
      }),
      s("col3", "color", "Gloss & tone", 45, 50, 2, { description: "Shine and a color refresh between appointments." }),
      s("col4", "color", "Color correction", 180, null, 3, { description: "Priced at your consultation, often over two sessions." }),
      s("bl1", "blonde", "Signature balayage", 210, 195, 0, {
        priceIsFrom: true,
        description: "Hand-painted lightness that grows out softly. Includes toner, treatment and finish.",
        imageUrl: photo("1554519934-e32b1629d9ee"),
      }),
      s("bl2", "blonde", "Face-framing highlights", 120, 120, 1),
      s("bl3", "blonde", "Full head highlights", 180, 165, 2, { priceIsFrom: true }),
      s("bl4", "blonde", "Toner refresh", 45, 45, 3),
      s("cu1", "curl", "Curl cut & define", 105, 105, 0, {
        description: "Cut dry, curl by curl, then washed and styled so you can see your pattern.",
        imageUrl: photo("1712641966810-611ff1503c6d"),
      }),
      s("cu2", "curl", "Dry curl cut", 75, 80, 1),
      s("cu3", "curl", "Wash & go", 60, 55, 2),
      s("cu4", "curl", "Natural hair treatment & style", 90, 90, 3),
      s("ex1", "ext", "Extensions consultation", 30, 20, 0, { description: "Color match and plan. Comes off your fitting." }),
      s("ex2", "ext", "Tape-in extensions", 180, 350, 1, {
        priceIsFrom: true,
        description: "Hand-tied tape-ins color-matched to your hair, fitted and cut to blend.",
        imageUrl: photo("1634449571017-5fecfd26ad76"),
      }),
      s("ex3", "ext", "Knotless braids", 300, 160, 2, { priceIsFrom: true, description: "Hair included. Mid-back length." }),
      s("ex4", "ext", "Extensions maintenance", 120, 95, 3),
      s("ca1", "care", "Bond repair treatment", 30, 35, 0, {
        description: "Rebuilds strength after color or heat. Add it to any appointment.",
        imageUrl: photo("1634449571010-02389ed0f9b0"),
      }),
      s("ca2", "care", "Scalp detox", 45, 45, 1),
      s("ca3", "care", "Deep moisture mask", 20, 25, 2),
    ],
    staff: [
      {
        ...person("at-p1", "Yewande Bello", "Founder · Curl specialist", "Opened Carmine in 2014. Cuts curls dry, shape first, and keeps Saturdays for curl cuts.", 0),
        photoUrl: photo("1699220274995-a37956b7e43e"),
        serviceIds: ["at-cu1", "at-cu2", "at-cut4"],
      },
      {
        ...person("at-p2", "Ciara Moran", "Balayage & blonde", "Twelve years of hand-painted color. Her own copper is the best advert we have.", 1),
        photoUrl: photo("1586535850392-fa315922a1ea"),
        serviceIds: ["at-bl1", "at-bl2", "at-col3"],
      },
      {
        ...person("at-p3", "Mira Novak", "Color director", "Rich brunettes, glosses and color correction. She'll plan your color a year ahead.", 2),
        photoUrl: photo("1634510979979-4be6881d31bb"),
        serviceIds: ["at-col2", "at-col4", "at-col1"],
      },
      {
        ...person("at-p4", "Ruth Mensah", "Braids & extensions", "Knotless braids and tape-ins, blended so nobody can find the join.", 3),
        photoUrl: photo("1614173968962-0e61c5ed196f"),
        serviceIds: ["at-ex2", "at-ex3", "at-ex4"],
      },
    ],
    hours: [
      ...weekHours("10:00", "19:00", [1, 2]),
      ...weekHours("10:00", "20:00", [3]),
      ...weekHours("10:00", "18:00", [4]),
      ...weekHours("09:00", "17:00", [5]),
    ],
    products: [],
  };
  data.business.email = "hello@carmine.example";
  data.business.phone = "(718) 555-0142";
  data.business.address = { line1: "412 Lewis Avenue", line2: "", city: "Brooklyn, NY", postcode: "11233", country: "US" };
  data.business.timezone = "America/New_York";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText =
    "Deposits are taken for appointments over two hours and come off your bill. Free changes up to 48 hours before your appointment; later cancellations and no-shows keep the deposit. Color services need a patch test 48 hours ahead.";
  return data;
}

/**
 * Exhibit demo: "Section", a fictional cut, color and texture studio in
 * Wicker Park, Chicago. Photos are free-licence Unsplash images (Unsplash
 * License; Unsplash+ excluded) served from Unsplash's CDN, none shared with
 * the Atelier demo. Facts and reviews are invented placeholders: the
 * template labels them as samples wherever they show.
 */
function exhibitDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#2b30e8", accentColor: "#d9dad5", font: "modern", footerColor: "#121212" },
    hero: {
      tagline: "Cut, color & texture studio · Wicker Park, Chicago",
      headline: "Your hair is the work.",
      subheadline:
        "Seven chairs on Milwaukee Avenue. No house look: we cut for how your hair grows and how you actually wear it, then show you how to do it yourself.",
      image: photo("1619218533116-f050e7d91d91"),
      ctaLabel: "Book a chair",
    },
    about: {
      heading: "No house look",
      body:
        "Section opened in a former print shop in 2017. We kept the tall windows and the track lights, painted everything white and hung our work on the walls, because good hair deserves to be looked at properly.\n\n" +
        "Every appointment starts with fifteen minutes of talking and looking: how your hair grows, how you style it on a Tuesday, what you're bored of. Then we cut for that, not for a photo.\n\n" +
        "We work across every texture, from fine and straight to 4C, and we'll tell you honestly when a color needs two visits rather than one.",
      image: photo("1781450090585-1a511b7066d9"),
      facts: [
        { value: "2017", label: "opened in a former print shop" },
        { value: "7 chairs", label: "and one long color bar" },
        { value: "Every texture", label: "fine, wavy, curly, coily, loc'd" },
      ],
    },
    services: {
      heading: "Services & prices",
      intro: "Every price includes a consultation and a finish. Long or very thick hair can take longer; we'll confirm the price before we start.",
    },
    team: {
      heading: "The stylists",
      intro: "Book the person, or book the service and we'll pair you with whoever suits your hair best.",
    },
    gallery: {
      heading: "Recent work",
      images: [
        { image: photo("1632765866070-3fadf25d3d5b"), caption: "Shaped afro, cut dry" },
        { image: photo("1554555819-f722cb0c01c5"), caption: "Lived-in blonde, curtain bangs" },
        { image: photo("1629857341572-95ab63bd5636"), caption: "Blunt bob with a heavy bangs" },
        { image: photo("1648157963892-fa90a04e278b"), caption: "Shag cut with lilac panels" },
        { image: photo("1579119159780-51419861f69f"), caption: "Curl cut, diffused" },
        { image: photo("1614020863825-28a0bb7e3c3c"), caption: "Copper gloss, twisted back" },
        { image: photo("1713845784497-fe3d7ed176d8"), caption: "Natural volume, rounded shape" },
        { image: photo("1483908046566-7389784ef261"), caption: "Cornrows, straight back" },
        { image: photo("1648010035195-6b0a56e14667"), caption: "Knotless braids, waist length" },
        { image: photo("1611590027211-b954fd027b51"), caption: "Long layers on 3A curls" },
        { image: photo("1568339434343-2a640a1a9946"), caption: "Skin fade with a design line" },
      ],
    },
    reviews: {
      heading: "Visitors' book",
      items: [
        {
          quote:
            "First stylist in ten years who asked how I actually do my hair in the morning. The cut still falls right two months later.",
          name: "Hana K.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "Jade took me from box-dye black to copper over two visits and talked me out of doing it in one. Correct call.",
          name: "Ellie R.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "My 4C hair has never been shaped this well. Cut dry, no shrinkage surprises.",
          name: "Folake A.",
          source: "Instagram",
        },
        {
          quote: "Best skin fade in Chicago, and he actually listens to what you want.",
          name: "Danny O.",
          source: "Google",
          rating: "5",
        },
      ],
    },
    booking: {
      heading: "Pick a chair. We'll do the rest.",
      body: "Pick a service, a stylist and a time in about a minute. Not sure what you need? Book a free fifteen-minute consultation.",
      ctaLabel: "Book a chair",
    },
    faqs: {
      heading: "Before your visit",
      items: [
        {
          question: "It's my first appointment. What should I book?",
          answer:
            "If you know what you want, book it. If you don't, book a free consultation: fifteen minutes, no pressure, and we'll suggest the right service and stylist.",
        },
        {
          question: "Do I need a consultation before color?",
          answer:
            "For balayage, a big change or color correction, yes. It includes a strand test, and we'll plan the time and price properly so there are no surprises on the day.",
        },
        {
          question: "How should I arrive?",
          answer:
            "With your hair as you normally wear it, so we can see how it behaves. For curl cuts, come with it dry and unstyled if you can.",
        },
        {
          question: "Do I need a patch test?",
          answer: "Yes, for any color service, at least 48 hours before. Pop in any time we're open; it takes five minutes.",
        },
        {
          question: "Do you take a deposit?",
          answer:
            "Only for appointments over two hours, such as balayage, braids and extensions. It comes off your bill on the day.",
        },
        {
          question: "What if I need to cancel or move my appointment?",
          answer:
            "Use the link in your confirmation email, or message us on WhatsApp. It's free up to 48 hours before; after that, or if you don't come, we keep the deposit.",
        },
        {
          question: "Where are you, and can I park?",
          answer:
            "On Milwaukee Avenue in Wicker Park, a five-minute walk from the Damen Blue Line stop. There's metered parking on Milwaukee, free parking on the side streets and a bike rack outside the door.",
        },
      ],
    },
    visit: {
      heading: "Find the studio",
      directions:
        "Five minutes' walk from the Damen Blue Line stop, or right by the 56 bus. Step-free entrance; ring the bell by the blue door.",
      showMap: true,
    },
    contact: {
      heading: "Ask us anything",
      intro: "Questions about a color, a quote for braids, or not sure what to book? Send a message and a stylist will reply.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
      whatsapp: "+1 312 555 0187",
    },
    seo: {
      description: "Section is a cut, color and texture studio in Wicker Park, Chicago, for every hair type.",
    },
  };

  const c = (id: string, name: string, position: number) => category(`ex-${id}`, name, position);
  const s = (
    id: string,
    cat: string,
    name: string,
    minutes: number,
    dollars: number | null,
    position: number,
    extra: Partial<Service> = {}
  ) => service(`ex-${id}`, `ex-${cat}`, name, minutes, dollars == null ? null : dollars * 100, position, extra);

  const data: SiteData = {
    business: demoBusiness("exhibit", "Section", content),
    categories: [
      c("cut", "Cuts & styling", 0),
      c("color", "Color", 1),
      c("blonde", "Balayage & blonde", 2),
      c("texture", "Curls & texture", 3),
      c("braids", "Braids & extensions", 4),
      c("care", "Treatments", 5),
    ],
    services: [
      s("cut1", "cut", "Restyle", 75, 78, 0, {
        description: "A new shape from scratch, planned around how your hair grows and how you wear it.",
        imageUrl: photo("1629857341643-e88fe6b60fef"),
      }),
      s("cut2", "cut", "Cut & finish", 60, 62, 1, { description: "Keep your shape sharp." }),
      s("cut3", "cut", "Short cut & fade", 45, 38, 2, { description: "Clippers, scissors, neck line." }),
      s("cut4", "cut", "Blowout", 45, 38, 3),
      s("cut5", "cut", "Silk press", 90, 70, 4, { priceIsFrom: true }),
      s("cut6", "cut", "Bang trim", 15, 10, 5, { description: "Between cuts, for existing clients." }),
      s("col1", "color", "Root color", 90, 72, 0),
      s("col2", "color", "All-over color", 120, 105, 1, {
        priceIsFrom: true,
        description: "One rich shade from root to tip, with a bond-builder and gloss.",
        imageUrl: photo("1752770720688-d2a181c69cb8"),
      }),
      s("col3", "color", "Gloss", 45, 48, 2, { description: "Shine and a tone refresh." }),
      s("col4", "color", "Vivid color", 180, 160, 3, { priceIsFrom: true, description: "Pinks, lilacs, blues. Lightening priced separately." }),
      s("col5", "color", "Color correction", 180, null, 4, { description: "Priced at your consultation." }),
      s("bl1", "blonde", "Balayage", 210, 190, 0, {
        priceIsFrom: true,
        description: "Hand-painted, soft at the root, so it grows out without a line.",
        imageUrl: photo("1785456283212-338f5bc44d50"),
      }),
      s("bl2", "blonde", "Face-framing highlights", 120, 115, 1),
      s("bl3", "blonde", "Full head highlights", 180, 160, 2, { priceIsFrom: true }),
      s("bl4", "blonde", "Toner", 45, 42, 3),
      s("tx1", "texture", "Curl cut", 90, 95, 0, {
        description: "Cut dry, curl by curl, then washed and styled so you can see your pattern.",
        imageUrl: photo("1664293282001-0363011a3cc9"),
      }),
      s("tx2", "texture", "Afro shape-up", 60, 55, 1),
      s("tx3", "texture", "Wash & go", 60, 50, 2),
      s("tx4", "texture", "Twist-out set", 90, 75, 3),
      s("br1", "braids", "Knotless braids", 300, 165, 0, {
        priceIsFrom: true,
        description: "Hair included, mid-back length. Neat parts, no tension on your edges.",
        imageUrl: photo("1613099084406-4b9140fc780a"),
      }),
      s("br2", "braids", "Cornrows", 90, 60, 1, { priceIsFrom: true }),
      s("br3", "braids", "Tape-in extensions", 180, 340, 2, { priceIsFrom: true, description: "Color-matched, fitted and cut to blend." }),
      s("br4", "braids", "Extensions consultation", 30, 0, 3, { description: "Color match and plan. Free." }),
      s("ca1", "care", "Bond repair", 30, 32, 0, {
        description: "Rebuilds strength after color or heat. Add it to any appointment.",
        imageUrl: photo("1787880172059-1c52decb1ca9"),
      }),
      s("ca2", "care", "Scalp treatment", 45, 42, 1),
      s("ca3", "care", "Steam & moisture", 30, 28, 2),
    ],
    staff: [
      {
        ...person("ex-p1", "Nadia Okafor", "Founder · Texture", "Opened Section in 2017. Cuts curls and coils dry, and keeps Saturdays for curl cuts.", 0),
        photoUrl: photo("1612928414075-bc722ade44f1"),
        serviceIds: ["ex-tx1", "ex-tx2", "ex-cut1"],
      },
      {
        ...person("ex-p2", "Jade Whitworth", "Color director", "Vivids, coppers and corrections. Will happily talk you out of a color that won't suit your routine.", 1),
        photoUrl: photo("1506863530036-1efeddceb993"),
        serviceIds: ["ex-col2", "ex-col4", "ex-col5"],
      },
      {
        ...person("ex-p3", "Tomasz Lis", "Cuts & fades", "Short hair, sharp lines, clean necks. Trained in barbering, stayed for the scissor work.", 2),
        photoUrl: photo("1578390432942-d323db577792"),
        serviceIds: ["ex-cut3", "ex-cut1", "ex-cut2"],
      },
      {
        ...person("ex-p4", "Amara Diallo", "Braids & extensions", "Knotless, cornrows and tape-ins. Neat parts, gentle on edges, never rushed.", 3),
        photoUrl: photo("1673470907547-1c0c6a996095"),
        serviceIds: ["ex-br1", "ex-br2", "ex-br3"],
      },
    ],
    hours: [
      ...weekHours("10:00", "19:00", [1, 2, 4]),
      ...weekHours("10:00", "20:00", [3]),
      ...weekHours("09:00", "17:00", [5]),
    ],
    products: [],
  };
  data.business.email = "studio@section.example";
  data.business.phone = "(312) 555-0187";
  data.business.address = { line1: "1540 N Milwaukee Ave", line2: "", city: "Chicago, IL", postcode: "60622", country: "US" };
  data.business.timezone = "America/Chicago";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText =
    "Deposits are taken for appointments over two hours and come off your bill. Free changes up to 48 hours before your appointment; later cancellations and no-shows keep the deposit. Color services need a patch test 48 hours ahead.";
  return data;
}

/**
 * Lido demo: "Lido", a fictional color, cut and curl salon on Sunset
 * Boulevard, Silver Lake, Los Angeles, in an old corner café that kept its yellow tiles.
 * Photos are free-licence Unsplash images (Unsplash License; Unsplash+
 * excluded) served from Unsplash's CDN, none shared with another demo. Facts and reviews are invented placeholders: the template
 * labels them as samples wherever they show.
 */
function lidoDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#f5d77c", accentColor: "#f6b9a0", font: "elegant", footerColor: "#3a1d2e" },
    hero: {
      tagline: "Color, cut & curl salon · Silver Lake, Los Angeles",
      headline: "Hair that feels like you on a really good day.",
      subheadline:
        "Six chairs, a wall of old yellow tiles and stylists who'd rather get it right than get it quick. Come in for a cut, a color, or just a chat about what your hair could do next.",
      image: photo("1629397685944-7073f5589754"),
      ctaLabel: "Book your visit",
    },
    about: {
      heading: "We kept the yellow tiles.",
      body:
        "When we took over the old corner café on Sunset Boulevard in 2019, the walls were covered in 1960s butter-yellow tiles. Everyone told us to rip them out. We kept every one, added six chairs and a very good coffee machine, and opened Lido.\n\n" +
        "We think a salon should feel like the best part of your week. So every visit starts with a proper chat: how your hair behaves, how much time you really spend on it, and what you'd love it to do. Then we plan the cut or color around you, not around a photo.\n\n" +
        "We work with every texture, from fine and straight to tight coils, and we'll always tell you honestly if a color needs two visits instead of one.",
      image: photo("1593854054082-0a521cfaf87f"),
      facts: [
        { value: "2019", label: "opened in an old corner café" },
        { value: "6 chairs", label: "and one big yellow wall" },
        { value: "All", label: "textures, straight to coily" },
        { value: "15 min", label: "free consultations" },
      ],
    },
    services: {
      heading: "Prices",
      intro: "Every appointment includes a consultation and a finish. Very long or thick hair can take a little longer, and we'll always confirm the price before we start.",
    },
    team: {
      heading: "The people behind the chairs",
      intro: "Book a favorite, or book the service and we'll pair you with the stylist who suits your hair best.",
    },
    gallery: {
      heading: "Fresh from the chair",
      images: [
        { image: photo("1601583844062-7487c80b56b7"), caption: "Soft, grown-out bob" },
        { image: photo("1707162740878-087394a935c7"), caption: "Shaped afro, picked out" },
        { image: photo("1675034741473-afed58a142e8"), caption: "Saturday morning, chair two" },
        { image: photo("1519713594620-c57c92a493c0"), caption: "Copper bob with a blunt line" },
        { image: photo("1522337360788-8b13dee7a37e"), caption: "Honey balayage, grown out soft" },
        { image: photo("1537532697849-8bf0a0b19a28"), caption: "Smoothing blowout" },
        { image: photo("1779350676620-fde279b1d023"), caption: "Sleek chin-length bob" },
        { image: photo("1519699047748-de8e457a634e"), caption: "Wash and go on 3C curls" },
        { image: photo("1674553048338-03f6a90a68df"), caption: "Long, defined curls" },
        { image: photo("1568046738123-300caca6d0ca"), caption: "Copper curls with a gloss" },
        { image: photo("1472747624745-ce92d32d3c24"), caption: "Dutch braid for a wedding" },
      ],
    },
    reviews: {
      heading: "Overheard at the shampoo bowls",
      items: [
        {
          quote:
            "I came in with a photo and left with something better, because Rosa actually asked how I wear my hair day to day. Three months on and it still falls right.",
          name: "Priya S.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "Jess took me from brassy box dye to a soft honey blonde over two visits, and talked me out of doing it in one. Correct call.",
          name: "Hannah W.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "First salon where my curls were cut dry and nobody reached for the straighteners. I actually like my hair now.",
          name: "Chloé D.",
          source: "Instagram",
        },
        {
          quote: "Leila's private room means I can relax and take my scarf off. Best blowout I've had in LA.",
          name: "Amira K.",
          source: "Google",
          rating: "5",
        },
      ],
    },
    booking: {
      heading: "Your chair's waiting.",
      body: "Pick a service, a stylist and a time in about a minute. Not sure what you need? Book a free fifteen-minute consultation and we'll work it out together.",
      ctaLabel: "Book your visit",
    },
    faqs: {
      heading: "Good to know",
      items: [
        {
          question: "Do I need a consultation first?",
          answer:
            "Not for a cut or a blowout. For a big change, any color on hair that's been dyed before, or extensions, we'd love to see you first. It's free, takes fifteen minutes, and you can book it online like any other appointment.",
        },
        {
          question: "What should I do before my appointment?",
          answer:
            "Come with your hair as you normally wear it, so we can see how it behaves. For curl cuts, come with it dry and unstyled if you can. Bring photos of hair you love, and hair you don't.",
        },
        {
          question: "Do you offer color consultations?",
          answer:
            "Yes. We'll look at your hair in daylight, talk through the shade, the upkeep and the cost, and do a patch test. Color services need a patch test at least 48 hours before your appointment.",
        },
        {
          question: "Can I reschedule?",
          answer:
            "Of course. Use the link in your confirmation email or send us a WhatsApp. Moving your appointment is free up to 48 hours before.",
        },
        {
          question: "Do you take a deposit?",
          answer:
            "Only for appointments over two hours, like balayage, braids and extensions. It's 20% of the service and comes straight off your bill on the day.",
        },
        {
          question: "What's your cancellation policy?",
          answer:
            "Cancel or move for free up to 48 hours before. After that, or if you don't come, we keep the deposit. We know life happens, so if it's an emergency just let us know.",
        },
        {
          question: "Where are you, and can I park?",
          answer:
            "On Sunset Boulevard in Silver Lake, between the bakery and the bike shop. There's free parking on the side streets and the 2 bus stops right outside.",
        },
      ],
    },
    visit: {
      heading: "Come and find us",
      directions:
        "Look for the yellow tiles on Sunset Boulevard, a short walk from Sunset Junction. The entrance is step-free and the coffee's always on.",
      showMap: true,
    },
    contact: {
      heading: "Ask us anything",
      intro: "Questions about color, a quote for braids, or not sure what to book? Send a message and one of the team will get back to you the same day.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
      whatsapp: "+1 323 555 0126",
    },
    seo: {
      description: "Lido is a warm, friendly color, cut and curl salon on Sunset Boulevard in Silver Lake, Los Angeles, for every hair type.",
    },
  };

  const c = (id: string, name: string, position: number) => category(`li-${id}`, name, position);
  const s = (
    id: string,
    cat: string,
    name: string,
    minutes: number,
    dollars: number | null,
    position: number,
    extra: Partial<Service> = {}
  ) => service(`li-${id}`, `li-${cat}`, name, minutes, dollars == null ? null : dollars * 100, position, extra);

  const data: SiteData = {
    business: demoBusiness("lido", "Lido", content),
    categories: [
      c("cut", "Cuts & styling", 0),
      c("color", "Color", 1),
      c("blonde", "Balayage", 2),
      c("curl", "Curls", 3),
      c("ext", "Braids & extensions", 4),
      c("care", "Treatments", 5),
    ],
    services: [
      s("cut1", "cut", "Restyle", 75, 72, 0, {
        description: "A whole new shape, planned around how your hair grows and how long you want to spend on it.",
        imageUrl: photo("1752770719951-bbe2c0175ae7"),
      }),
      s("cut2", "cut", "Cut & blowout", 60, 58, 1, { description: "Keep your shape fresh." }),
      s("cut3", "cut", "Short cut", 45, 40, 2, { description: "Pixies, crops and grown-out fades." }),
      s("cut4", "cut", "Blowout", 45, 36, 3, { description: "Smooth, bouncy or big. Lasts till Sunday." }),
      s("cut5", "cut", "Silk press", 90, 65, 4, { priceIsFrom: true }),
      s("cut6", "cut", "Bang trim", 15, 8, 5, { description: "Between cuts, for existing clients." }),
      s("cut7", "cut", "Occasion hair", 60, 55, 6, { priceIsFrom: true, description: "Updos, braids and waves for weddings and big nights." }),
      s("col1", "color", "Root color", 90, 68, 0),
      s("col2", "color", "All-over color", 120, 95, 1, {
        priceIsFrom: true,
        description: "One rich, glossy shade from root to tip, from soft pastels to deep coppers.",
        imageUrl: photo("1769007783470-cf53b045bab1"),
      }),
      s("col3", "color", "Gloss & tone", 45, 45, 2, { description: "Shine and a tone refresh between colors." }),
      s("col4", "color", "Pastel or vivid", 180, 150, 3, { priceIsFrom: true, description: "Pinks, peaches, lilacs. Lightening priced separately." }),
      s("col5", "color", "Color correction", 180, null, 4, { description: "Priced at your consultation." }),
      s("col6", "color", "Color consultation", 15, 0, 5, { description: "Shade, upkeep, cost and a patch test." }),
      s("bl1", "blonde", "Balayage", 210, 175, 0, {
        priceIsFrom: true,
        description: "Hand-painted and soft at the root, so it grows out without a line.",
        imageUrl: photo("1497433550656-7fb185be365e"),
      }),
      s("bl2", "blonde", "Face-framing pieces", 90, 95, 1),
      s("bl3", "blonde", "Full head highlights", 180, 150, 2, { priceIsFrom: true }),
      s("bl4", "blonde", "Balayage refresh", 120, 120, 3, { description: "Toner, a few new pieces and a cut." }),
      s("cu1", "curl", "Curl cut", 90, 85, 0, {
        description: "Cut dry, curl by curl, then washed and styled so you can see your pattern.",
        imageUrl: photo("1594185230805-68f37369b450"),
      }),
      s("cu2", "curl", "Curl refresh", 60, 55, 1, { description: "Shape-up, deep condition and a defined finish." }),
      s("cu3", "curl", "Afro shape-up", 60, 50, 2),
      s("cu4", "curl", "Twist-out set", 90, 70, 3),
      s("ex1", "ext", "Knotless braids", 300, 160, 0, {
        priceIsFrom: true,
        description: "Hair included, mid-back length. Neat parts and no tension on your edges.",
        imageUrl: photo("1708170236215-b6edcad7f49a"),
      }),
      s("ex2", "ext", "Cornrows", 90, 55, 1, { priceIsFrom: true }),
      s("ex3", "ext", "Tape-in extensions", 180, 320, 2, { priceIsFrom: true, description: "Color-matched, fitted and cut to blend." }),
      s("ex4", "ext", "Extensions consultation", 30, 0, 3, { description: "Color match and plan." }),
      s("ca1", "care", "Bond repair", 30, 30, 0, {
        description: "Rebuilds strength after color or heat. Add it to any appointment.",
        imageUrl: photo("1717160675489-7779f2c91999"),
      }),
      s("ca2", "care", "Scalp treatment", 45, 40, 1, { description: "Gentle exfoliation and a long head massage." }),
      s("ca3", "care", "Steam & moisture", 30, 26, 2),
    ],
    staff: [
      {
        ...person("li-p1", "Rosa Bell", "Founder · Cuts & curls", "Opened Lido in 2019 after twelve years in LA salons. Cuts curls dry, loves a big restyle, and still answers most of the DMs herself.", 0),
        photoUrl: photo("1580489944761-15a19d654956"),
        serviceIds: ["li-cut1", "li-cu1", "li-cu2"],
      },
      {
        ...person("li-p2", "Jess Moreno", "Color & balayage", "Hand-paints every balayage and will always tell you when it's a two-visit job. Happiest with a soft, grown-out honey blonde.", 1),
        photoUrl: photo("1623156216293-022158290ebf"),
        serviceIds: ["li-bl1", "li-col2", "li-col4"],
      },
      {
        ...person("li-p3", "Leila Haddad", "Cuts & styling", "Precise bobs, curtain bangss and blowouts that last. Offers women-only appointments in our private back room.", 2),
        photoUrl: photo("1606416132922-22ab37c1231e"),
        serviceIds: ["li-cut2", "li-cut4", "li-cut7"],
      },
      {
        ...person("li-p4", "Tia Mensah", "Braids & extensions", "Knotless braids, cornrows and tape-ins. Gentle on edges, generous with snacks on the long sessions.", 3),
        photoUrl: photo("1643956740911-62c19a5405f0"),
        serviceIds: ["li-ex1", "li-ex2", "li-ex3"],
      },
    ],
    hours: [
      ...weekHours("10:00", "18:00", [1, 2]),
      ...weekHours("10:00", "20:00", [3, 4]),
      ...weekHours("09:00", "17:00", [5]),
    ],
    products: [],
  };
  data.business.email = "hello@lido.example";
  data.business.phone = "(323) 555-0126";
  data.business.address = { line1: "3814 Sunset Blvd", line2: "", city: "Los Angeles, CA", postcode: "90026", country: "US" };
  data.business.timezone = "America/Los_Angeles";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText =
    "Appointments over two hours need a 20% deposit, which comes off your bill. Free changes up to 48 hours before your appointment; later cancellations and no-shows keep the deposit. Color services need a patch test 48 hours ahead.";
  return data;
}

/**
 * Curl Assembly demo: "Curl Assembly", a fictional curl, coil and wave
 * salon on Milwaukee Avenue in Logan Square, Chicago. Its services, prices,
 * opening hours, team and salon policies are the Atelier demo's, re-keyed,
 * so the two demos never disagree on what a service costs; only the words,
 * photos and contact details are its own. Contact details are fictional
 * (555 number, .example email). Photos are free-licence Unsplash images
 * (Unsplash License; Unsplash+ excluded) served from Unsplash's CDN, none
 * shared with another demo. Facts and reviews are invented placeholders:
 * the template labels them as samples wherever they show.
 */
function curlAssemblyDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#f2462e", accentColor: "#9fd6f2", font: "elegant", footerColor: "#141414" },
    hero: {
      tagline: "Curl, coil & wave salon · Logan Square, Chicago",
      headline: "Every curl pattern, cut like it matters.",
      subheadline:
        "Waves, curls and coils, from a first big chop to a copper refresh. Every appointment starts with a real conversation about your hair.",
      image: photo("1780953727560-2db5c5aadd51"),
      ctaLabel: "Book a chair",
    },
    about: {
      heading: "Made for the hair other salons send away.",
      body:
        "Curl Assembly started with a simple idea: nobody should have to explain their own hair to the person cutting it.\n\n" +
        "We cut curls dry, one at a time, so you can see the shape take form as we go. We talk about how your hair behaves on a humid August afternoon and a dry January morning, how long you really spend on it, and what you'd like it to do next. Then we plan the cut or color around you.\n\n" +
        "Our chairs are for every texture, from loose waves to tight 4C coils, and for anyone who has ever left a salon with hair that didn't look like theirs. Come as you are. Bring photos, questions and your usual products.",
      image: photo("1761839256840-7780a45b85dc"),
      facts: [
        { value: "Dry cut", label: "every curl cut starts on dry hair" },
        { value: "2A to 4C", label: "loose waves to tight coils" },
        { value: "4 chairs", label: "and a lot of conversation" },
        { value: "Milwaukee Ave", label: "a short walk from the Blue Line" },
      ],
    },
    services: {
      heading: "Services & prices",
      intro:
        "Every appointment includes a consultation and a finish. Very long or dense hair can take a little longer, and we'll always confirm the price before we start.",
    },
    team: {
      heading: "The people with the scissors",
      intro: "Each of us has a specialty. Book the person you love, or book the service and let us pair you up.",
    },
    gallery: {
      heading: "Curls on Milwaukee Avenue",
      images: [
        { image: photo("1544535379-b81233c1a64e"), caption: "Big, loose 3C curls, shaken out" },
        { image: photo("1641522682419-7e52d83a8ce5"), caption: "Honey tips on tight ringlets" },
        { image: photo("1676025911719-32ff252572e9"), caption: "Curl cut and define on 3B hair" },
        { image: photo("1757866332696-ce0edc39b733"), caption: "Knotless braids in progress" },
        { image: photo("1560264641-1b5191cc63e2"), caption: "Soft 2C waves, no heat" },
        { image: photo("1588527962980-72746d95973e"), caption: "Coily crown, twisted and set" },
        { image: photo("1615418098934-5dfdff1318a6"), caption: "Dense curls, cut to fall forward" },
        { image: photo("1757866332825-42368c1105e8"), caption: "Square parts, neat and even" },
        { image: photo("1672857994550-154578be9f41"), caption: "Grown-out curls, cleaned up" },
        { image: photo("1707741902060-f6caee412f26"), caption: "Picked-out afro" },
        { image: photo("1770576568718-6747e3d85de8"), caption: "Long waves with a soft shape" },
      ],
    },
    reviews: {
      heading: "Letters from the chair",
      items: [
        {
          quote:
            "First time anyone has cut my 4C hair dry and actually explained what they were doing. Two months later the shape still holds.",
          name: "Danielle R.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "I walked in with frizz and a photo from 2016. I walked out with my own curls back.",
          name: "Marcus T.",
          source: "Instagram",
        },
        {
          quote: "Ciara talked me out of bleaching it all in one go. Two sessions later, the copper is perfect and my curls still bounce.",
          name: "Ana P.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "Ruth's knotless braids lasted seven weeks and my edges are fine. That's the review.",
          name: "Keisha M.",
          source: "Google",
          rating: "5",
        },
      ],
    },
    booking: {
      heading: "Your chair is waiting.",
      body: "Pick a service, a stylist and a time in about a minute. Not sure what to book? Start with a consultation and we'll plan it together.",
      ctaLabel: "Book a chair",
    },
    faqs: {
      heading: "Asked and answered",
      items: [
        {
          question: "How should I come to a curl cut?",
          answer:
            "With your hair clean, dry and worn the way you usually wear it: no ponytail, braids or slicked-back styles, so we can see your pattern. Bring the products you use at home.",
        },
        {
          question: "Do I need a consultation first?",
          answer:
            "Not for cuts, styling or treatments. For extensions, color correction or a big color change, book a consultation first so we can plan the time and price properly.",
        },
        {
          question: "Do you work with every texture?",
          answer:
            "Yes. Our team works with loose waves, curls and tight coils, and with locs and braids. If you're not sure which service fits your hair, send us a message with a photo.",
        },
        {
          question: "Do you take a deposit?",
          answer: "Only for appointments over two hours, such as color and braids. The deposit comes off your final bill.",
        },
        {
          question: "How do I reschedule?",
          answer:
            "Use the link in your confirmation email, or message us on WhatsApp. Changes are free up to 48 hours before your appointment.",
        },
        {
          question: "Where are you?",
          answer:
            "On Milwaukee Avenue in Logan Square, a short walk from the Logan Square Blue Line station. There's metered street parking and bike racks outside.",
        },
      ],
    },
    visit: {
      heading: "Come find us",
      directions:
        "A short walk from the Logan Square Blue Line station. Step-free entrance, and the shampoo bowls are on the ground floor.",
      showMap: true,
    },
    contact: {
      heading: "Write to us",
      intro: "Questions about your curls, a quote for braids, or not sure what to book? Send us a note and we'll write back.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
      whatsapp: "+1 773 555 0187",
    },
    seo: {
      description: "Curl Assembly is a curl, coil and wave salon in Logan Square, Chicago, for every curl pattern.",
    },
  };

  // Services, prices, hours, team and policies: the Atelier demo's, re-keyed.
  const base = atelierDemo();
  const rekey = (id: string) => id.replace(/^at-/, "ca-");
  const servicePhotos: Record<string, string> = {
    "at-cut3": photo("1580618672591-eb180b1a973f"),
    "at-col2": photo("1760044567431-423934a340fa"),
    "at-bl1": photo("1500917293891-ef795e70e1f6"),
    "at-cu1": photo("1648600076524-06f310f0e489"),
    "at-ex3": photo("1527203561188-dae1bc1a417f"),
  };
  const staffPhotos: Record<string, string> = {
    "at-p1": photo("1765607476376-9574ea76b2ee"),
    "at-p2": photo("1787293420024-ef3d702a834b"),
    "at-p3": photo("1786077065293-6c3811a8166c"),
    "at-p4": photo("1774660810725-fb04e002003d"),
  };

  const data: SiteData = {
    business: demoBusiness("curl-assembly", "Curl Assembly", content),
    categories: base.categories.map((item) => ({ ...item, id: rekey(item.id) })),
    services: base.services.map((item) => ({
      ...item,
      id: rekey(item.id),
      categoryId: item.categoryId ? rekey(item.categoryId) : item.categoryId,
      imageUrl: servicePhotos[item.id] ?? "",
    })),
    staff: base.staff.map((item) => ({
      ...item,
      id: rekey(item.id),
      bio: item.bio.replace(/Carmine/g, "Curl Assembly"),
      photoUrl: staffPhotos[item.id] ?? "",
      serviceIds: item.serviceIds.map(rekey),
    })),
    hours: base.hours,
    products: [],
  };
  data.business.email = "hello@curlassembly.example";
  data.business.phone = "(773) 555-0187";
  data.business.address = { line1: "2741 N Milwaukee Ave", line2: "", city: "Chicago, IL", postcode: "60647", country: "US" };
  data.business.timezone = "America/Chicago";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText = base.business.policiesText;
  return data;
}

/**
 * Sundown Club demo: "Sundown Club", a fictional nail studio in Palm Springs,
 * California. Everything here is sample content: the services and prices are
 * a plausible nail menu written for the demo (no real studio's price list),
 * contact details are fictional (555 number, .example email), and the facts
 * and reviews are invented placeholders that the template labels as samples
 * wherever they show. The team has no photos on purpose: the template shows
 * initials, so no stock face stands in for a real nail tech. Photos are
 * free-licence Unsplash images (Unsplash License; Unsplash+ excluded) served
 * from Unsplash's CDN, none shared with another demo.
 */
function sundownClubDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#2fa9d6", accentColor: "#ffc93c", font: "elegant", footerColor: "#14254a" },
    hero: {
      tagline: "Nail studio · Palm Springs, CA",
      headline: "Nails with a little sunshine.",
      subheadline:
        "Classic manicures, poolside pedicures and nail art with a sense of humor. Pull up a chair, pick a color and stay a while.",
      image: photo("1571290274554-6a2eaa771e5f"),
      ctaLabel: "Book a chair",
    },
    about: {
      heading: "Welcome to the club.",
      body:
        "Sundown Club is a neighborhood nail studio for locals, snowbirds and anyone in town for the weekend. Membership is free: just book a chair.\n\n" +
        "We do the classics properly, with clean tools, careful cuticle work and polish that lasts past check-out. And when you want something louder, our nail artists will happily paint stripes, sunsets, cherries or a tiny swimming pool on every finger.\n\n" +
        "Come in with a photo, an idea or no plan at all. We'll pour you something cold and find a shade you'll love.",
      image: photo("1619607146034-5a05296c8f9a"),
      facts: [
        { value: "200+", label: "polish shades on the wall" },
        { value: "6", label: "manicure chairs" },
        { value: "3", label: "pedicure loungers" },
        { value: "7 days", label: "open every day of the week" },
      ],
    },
    services: {
      heading: "The club menu",
      intro: "Every service includes shaping, cuticle care and your choice of color. Nail art is priced per set, and we'll always confirm the price before we start.",
    },
    team: {
      heading: "The crew",
      intro: "Book the nail tech you love, or book the service and we'll pair you with whoever's free.",
    },
    gallery: {
      heading: "Greetings from the club",
      images: [
        { image: photo("1754799670312-8e7da8e40ad7"), caption: "Navy, gold and white nail art" },
        { image: photo("1629711667596-1b5f69bdba7f"), caption: "Candy-colored tips" },
        { image: photo("1599718822084-2c541d99afc8"), caption: "Sunshine yellow, short and square" },
        { image: photo("1764069373561-25954ac5a81c"), caption: "Long red almonds" },
        { image: photo("1777288390469-828f8816231c"), caption: "Leopard and leaf nail art" },
        { image: photo("1743594789863-dc461a9b283e"), caption: "Soft nudes for two" },
        { image: photo("1519014816548-bf5fe059798b"), caption: "Red tips with a little message" },
        { image: photo("1664643411326-6c589531be3c"), caption: "Classic pedicure in hot pink" },
        { image: photo("1735236007245-9dc6e28bbe56"), caption: "Hand-painted winter trees" },
        { image: photo("1770210257340-dc2b0f44642a"), caption: "Gold chrome almonds" },
        { image: photo("1736434518489-0eb84070017f"), caption: "Glossy taupe, almond shape" },
        { image: photo("1779636198585-658170ee0283"), caption: "Tools out, ready for the next guest" },
      ],
    },
    reviews: {
      heading: "Postcards from guests",
      items: [
        {
          quote: "Came in for a quick gel manicure, left with tiny lemons on two fingers. Zero regrets. Lasted the whole trip.",
          name: "Priya S.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "The best pedicure I've had in the desert. They took their time and the chair faces the mountains.",
          name: "Denise W.",
          source: "Yelp",
          rating: "5",
        },
        {
          quote: "I showed them a blurry screenshot and they nailed it. Literally.",
          name: "Jordan K.",
          source: "Instagram",
        },
      ],
    },
    booking: {
      heading: "Your chair is waiting.",
      body: "Pick a service, a nail tech and a time in about a minute. Walk-ins are welcome when there's a free chair.",
      ctaLabel: "Book a chair",
    },
    faqs: {
      heading: "Club rules",
      items: [
        {
          question: "Do you take walk-ins?",
          answer: "Yes, when a chair is free. Weekends book up fast, so booking online is the surest way to get the time you want.",
        },
        {
          question: "How long does gel last?",
          answer: "Usually two to three weeks. Book a gel removal with your next set, or come back for a soak-off so we can take it off gently.",
        },
        {
          question: "Can I bring my own design?",
          answer: "Please do. Bring a photo or a sketch. Simple art is priced per set; for detailed hand-painting, book a nail art consultation first.",
        },
        {
          question: "Do you take a deposit?",
          answer: "Only for extension sets and group bookings. The deposit comes off your final bill.",
        },
        {
          question: "How do I reschedule?",
          answer: "Use the link in your confirmation email, or call us. Changes are free up to 24 hours before your appointment.",
        },
      ],
    },
    visit: {
      heading: "Find the club",
      directions: "On Palm Canyon Drive, two blocks south of the fountain. Free parking behind the building, and a step-free entrance from the lot.",
      showMap: true,
    },
    contact: {
      heading: "Send us a note",
      intro: "Planning a bachelorette, a group visit or a big nail art idea? Tell us about it and we'll write back.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
    },
    seo: {
      description: "Sundown Club is a cheerful nail studio in Palm Springs, California: manicures, pedicures, gel, extensions and nail art.",
    },
  };

  const c = (id: string, name: string, position: number) => category(`sc-${id}`, name, position);
  const s = (
    id: string,
    cat: string,
    name: string,
    minutes: number,
    dollars: number | null,
    position: number,
    extra: Partial<Service> = {}
  ) => service(`sc-${id}`, `sc-${cat}`, name, minutes, dollars == null ? null : dollars * 100, position, extra);

  const data: SiteData = {
    business: demoBusiness("sundown-club", "Sundown Club", content),
    categories: [
      c("mani", "Manicures", 0),
      c("pedi", "Pedicures", 1),
      c("gel", "Gel & extensions", 2),
      c("art", "Nail art", 3),
      c("extra", "Little extras", 4),
    ],
    services: [
      s("m1", "mani", "Club manicure", 30, 30, 0, {
        description: "Shape, cuticle care and a classic polish in any shade on the wall.",
        imageUrl: photo("1637851362556-46d07c374023"),
      }),
      s("m2", "mani", "Gel manicure", 45, 45, 1, { description: "Glossy, chip-free color for two to three weeks." }),
      s("m3", "mani", "French manicure", 45, 40, 2),
      s("m4", "mani", "Express polish change", 15, 18, 3),
      s("m5", "mani", "Kids' polish (under 12)", 15, 15, 4),
      s("p1", "pedi", "Poolside pedicure", 45, 48, 0, {
        description: "Soak, scrub, shape and polish, with a long foot and calf massage.",
        imageUrl: photo("1778098221994-015e8abb4336"),
      }),
      s("p2", "pedi", "Gel pedicure", 60, 60, 1),
      s("p3", "pedi", "Deluxe cabana pedicure", 75, 72, 2, { description: "Everything in the poolside, plus a mask, hot towels and paraffin." }),
      s("p4", "pedi", "Express pedicure", 30, 35, 3),
      s("g1", "gel", "Gel-X extensions", 90, 75, 0, {
        priceIsFrom: true,
        description: "Soft gel tips in any shape and length, finished in your color.",
        imageUrl: photo("1772322586702-73125782bd99"),
      }),
      s("g2", "gel", "Builder gel overlay", 60, 55, 1, { description: "Strength for natural nails, no tips." }),
      s("g3", "gel", "Extension fill", 60, 50, 2, { priceIsFrom: true }),
      s("g4", "gel", "Gel or extension removal", 20, 15, 3),
      s("a1", "art", "Simple art, per set", 20, 12, 0, {
        description: "Dots, stripes, tips, a little cherry. Add it to any manicure.",
        imageUrl: photo("1771441580033-3979bc33627b"),
      }),
      s("a2", "art", "Statement art, per set", 45, 30, 1, { priceIsFrom: true, description: "Hand-painted designs on every nail." }),
      s("a3", "art", "Chrome or cat-eye finish", 15, 10, 2),
      s("a4", "art", "Nail art consultation", 15, 0, 3, { description: "Bring your idea; we'll plan the design, time and price." }),
      s("x1", "extra", "Paraffin dip", 15, 12, 0),
      s("x2", "extra", "Nail repair, per nail", 10, 5, 1),
      s("x3", "extra", "10-minute hand massage", 10, 10, 2),
    ],
    staff: [
      {
        ...person("sc-p1", "Marisol Vega", "Founder · Nail art", "Started painting cherries on friends' nails in high school and never stopped. Happiest with a tiny brush and a big idea.", 0),
        serviceIds: ["sc-a2", "sc-g1", "sc-a4"],
      },
      {
        ...person("sc-p2", "Dee Carter", "Pedicures & classics", "Runs the pedicure loungers like a well-kept pool deck. Known for the longest massages in the studio.", 1),
        serviceIds: ["sc-p1", "sc-p3", "sc-m1"],
      },
      {
        ...person("sc-p3", "Kim Tran", "Gel & extensions", "Builds gel sets that last and shapes them to suit your hands. Ask about soft square.", 2),
        serviceIds: ["sc-g1", "sc-g2", "sc-m2"],
      },
    ],
    hours: [...weekHours("10:00", "18:00", [0, 1, 2]), ...weekHours("10:00", "19:00", [3, 4]), ...weekHours("09:00", "18:00", [5]), ...weekHours("11:00", "16:00", [6])],
    products: [],
  };
  data.business.email = "hello@sundownclub.example";
  data.business.phone = "(760) 555-0148";
  data.business.address = { line1: "1190 S Palm Canyon Dr", line2: "", city: "Palm Springs, CA", postcode: "92264", country: "US" };
  data.business.timezone = "America/Los_Angeles";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText =
    "Extension sets and group bookings need a $20 deposit, which comes off your bill. Free changes up to 24 hours before your appointment; later cancellations and no-shows keep the deposit. Please arrive with bare nails, or book a removal with your service.";
  return data;
}

/**
 * Color Study demo: "Color Study", a fictional color salon in Minneapolis.
 *
 * Services, prices, team names, hours and policies are the Atelier demo's
 * (the shared hair salon sample data), less the categories a color salon
 * wouldn't list. Contact details are fictional (555 number, .example email).
 * Facts only restate the demo's own data; reviews are invented placeholders
 * the template labels as samples. The team has no photos on purpose: the
 * template shows initials, so no stock face stands in for a real colorist.
 * Photos are free-license Unsplash images (Unsplash License; Unsplash+
 * excluded) served from Unsplash's CDN, none shared with another demo.
 */
function colorStudyDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#0b6a57", accentColor: "#c8b6fa", font: "elegant", footerColor: "#0f211c" },
    hero: {
      tagline: "Hair color salon in Minneapolis, Minnesota",
      headline: "Your color, mixed from scratch.",
      subheadline: "Custom color, blonding and corrective work, planned around your hair and how often you want to be back in the chair.",
      image: photo("1470259078422-826894b933aa"),
      ctaLabel: "Book a visit",
    },
    gallery: {
      heading: "Color, up close",
      images: [
        { image: photo("1571291903893-c6152b2efc22"), caption: "Turquoise into deep blue on a layered bob" },
        { image: photo("1629617375711-8f591cfa357e"), caption: "Copper on natural curls" },
        { image: photo("1519421692594-d7a3f3e3fe5f"), caption: "Pale, even blonde" },
        { image: photo("1586266195531-76cfa365cb43"), caption: "Panels of red, orange and near-black" },
        { image: photo("1661818302487-467621dd1c19"), caption: "Blue-black on dense curls" },
        { image: photo("1787616291784-0de8970e3ad4"), caption: "Warm copper on a curly crop" },
        { image: photo("1574773004910-1eeaabb62b55"), caption: "Smoky lavender with a soft root" },
        { image: photo("1658322558683-2524c9b62d04"), caption: "Brunette with chestnut and pale ends" },
        { image: photo("1554519515-242161756769"), caption: "Violet with a hidden rainbow" },
      ],
    },
    services: {
      heading: "The consultation menu",
      intro: "Every visit starts with a look at your hair and a talk about upkeep. We agree on the final price before we mix anything.",
    },
    about: {
      heading: "We plan it before we paint it.",
      body:
        "Good color starts with questions. What's on your hair now? How much time do you want to spend on it? What did you love, and what never felt like you?\n\n" +
        "Then we mix. Every formula is made for one head of hair, whether that's a quiet brunette, a careful blonde or a green you've been thinking about for years.\n\n" +
        "If a change needs more than one visit, we'll say so on day one. You'll leave knowing what we used, how to look after it and when it will need us again.",
      image: photo("1605980625982-b128a7e7fde2"),
      facts: [
        { value: "3", label: "people on the color bench" },
        { value: "1 formula", label: "mixed for each client" },
        { value: "48 hours", label: "for a patch test before color" },
        { value: "Tue to Sat", label: "open five days a week" },
      ],
    },
    team: {
      heading: "Who's mixing",
      intro: "Book the person who does the color you're after, or start with a service and see who's free.",
    },
    faqs: {
      heading: "Upkeep, honestly",
      items: [
        {
          question: "How often will I need to come back?",
          answer:
            "It depends on the color. Root color usually wants a visit every four to six weeks. Balayage grows out softly, so many people leave it three or four months. Tell us what suits your life and we'll plan the color around it.",
        },
        {
          question: "Can you fix color that's gone wrong?",
          answer:
            "Often, yes. Color correction starts with a conversation about everything that's been on your hair, so bring photos if you have them. It's priced at your consultation and often takes more than one session.",
        },
        {
          question: "Can I go blonde in one visit?",
          answer: "Sometimes. It depends on your starting color and your hair's condition. If it's safer to take two or three visits, we'll show you what each stage will look like.",
        },
        {
          question: "How do I keep vivid color bright?",
          answer: "Wash less often, use cool water and a color-safe shampoo, and keep heat low. Bright shades do fade, so we'll talk about how yours will look on the way out, too.",
        },
        {
          question: "Do I need a patch test?",
          answer: "Yes, 48 hours before any color service. It's a quick visit.",
        },
      ],
    },
    reviews: {
      heading: "From the chair",
      items: [
        {
          quote: "They asked more questions than I did. I left with a copper I'd been trying to describe for years.",
          name: "Hannah L.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "I came in with three box dyes to undo. They told me it would take two visits, and it took two visits.",
          name: "Devon R.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "My curls still feel like my curls. They're just blue now.",
          name: "Imani T.",
          source: "Instagram",
        },
      ],
    },
    visit: {
      heading: "Come by the bench",
      directions: "Street parking out front and a step-free entrance. Coming in winter? There's room for your boots by the door.",
      showMap: true,
    },
    contact: {
      heading: "Ask a colorist",
      intro: "Tell us what's on your hair now and what you'd like next. We'll suggest where to start.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
    },
    booking: {
      heading: "Bring the color you can't stop thinking about.",
      body: "Choose a service, a colorist and a time. We'll work out the rest together.",
      ctaLabel: "Book a visit",
    },
    seo: {
      description: "Color Study is a hair salon in Minneapolis for custom color, blonding and corrective color.",
    },
  };

  const source = atelierDemo();
  const rekey = (id: string) => id.replace(/^at-/, "cs-");
  const order = ["at-color", "at-blonde", "at-care", "at-cut"];
  // One strand photo per category, in place of Atelier's.
  const strands: Record<string, string> = {
    "at-col2": photo("1620939391250-eb822ac0818a"),
    "at-bl1": photo("1554519934-e32b1629d9ee"),
    "at-ca1": photo("1673545931906-dc923a11a5a4"),
    "at-cut1": photo("1560264641-1b5191cc63e2"),
  };
  const services = source.services
    .filter((item) => item.categoryId && order.includes(item.categoryId))
    .map((item) => ({ ...item, id: rekey(item.id), categoryId: rekey(item.categoryId ?? ""), imageUrl: strands[item.id] ?? "" }));
  const listed = new Set(services.map((item) => item.id));
  const team: [string, string, string][] = [
    ["at-p3", "Color director", "Rich brunettes, glosses and color correction. She'll plan your color a year ahead if you let her."],
    ["at-p2", "Balayage & blonde", "Hand-painted lightness and careful blonding. Will talk you out of a third bleach session."],
    ["at-p1", "Curls, cuts & silk presses", "Works with your texture first, then the color. Shapes cuts around how your hair actually falls."],
  ];

  // Yewande's Atelier services are mostly curl cuts, which this menu doesn't list.
  const more: Record<string, string[]> = { "at-p1": ["at-cut4", "at-cut1", "at-ca3"] };

  const data: SiteData = {
    ...source,
    business: demoBusiness("color-study", "Color Study", content),
    categories: source.categories
      .filter((item) => order.includes(item.id))
      .map((item) => ({ ...item, id: rekey(item.id), position: order.indexOf(item.id) }))
      .sort((a, b) => a.position - b.position),
    services,
    staff: team.flatMap(([id, role, bio], position) =>
      source.staff
        .filter((item) => item.id === id)
        .map((item) => ({ ...item, id: rekey(id), role, bio, position, photoUrl: "", serviceIds: (more[id] ?? item.serviceIds).map(rekey).filter((service) => listed.has(service)) }))
    ),
  };
  data.business.email = "hello@colorstudy.example";
  data.business.phone = "(612) 555-0136";
  data.business.address = { line1: "100 Sample Street NE", line2: "", city: "Minneapolis, MN", postcode: "55413", country: "US" };
  data.business.timezone = "America/Chicago";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText = source.business.policiesText;
  return data;
}

/**
 * Side B demo: "Side B Hair Club", a fictional hair salon in the Bywater,
 * New Orleans. Its services, prices, opening hours and salon policies are the
 * Atelier demo's, re-keyed (less extensions and braiding, which this salon
 * doesn't offer), so the demos never disagree on what a service costs. The
 * team keeps that demo's names, roles and services; bios are rewritten
 * without years or other claims, and there are no portraits on purpose, so no
 * stock face stands in for a real stylist. Contact details are fictional (555
 * number, .example email). Photos are free-licence Unsplash images (Unsplash
 * License; Unsplash+ excluded) served from Unsplash's CDN, none shared with
 * another demo. Facts and reviews are invented placeholders: the template
 * labels them as samples wherever they show.
 */
function sideBDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#43163f", accentColor: "#8df5a6", font: "elegant", footerColor: "#170c1b" },
    hero: {
      tagline: "Hair salon in the Bywater, New Orleans",
      headline: "Every head has its own rhythm.",
      subheadline: "Cuts, color and styling for every texture, in a small room with the lights down and a record on.",
      image: photo("1791397113350-8ab83407b4e9"),
      ctaLabel: "Book a chair",
    },
    services: {
      heading: "Tonight's set list",
      intro: "Every appointment starts with a conversation and ends with a finish. If your hair needs more time than we planned, we'll agree the price with you before we start.",
    },
    gallery: {
      heading: "Caught in the light",
      images: [
        { image: photo("1783013953489-2071000e35bc"), caption: "Soft, full curls cut to the collarbone" },
        { image: photo("1779911915336-35c871d32fb5"), caption: "Honey blonde with a heavy bang" },
        { image: photo("1797679058678-8f4077fd81f7"), caption: "Cornrows into a low bun" },
        { image: photo("1775203033122-0c0f1220b9b1"), caption: "Long layers, all movement" },
        { image: photo("1774379457574-692fd39c4315"), caption: "Copper curls, brushed out and shaped" },
        { image: photo("1790644895971-08b44a4962da"), caption: "Locs, tied up and out of the way" },
        { image: photo("1568038479111-87bf80659645"), caption: "Ash blonde with a lived-in root" },
        { image: photo("1759354192456-71975b190c51"), caption: "A round shape on dense curls" },
        { image: photo("1762291629616-3e2c044c79a0"), caption: "Loose waves, air-dried" },
      ],
    },
    about: {
      heading: "The side you play for yourself.",
      body:
        "Side A is the hit everyone knows. Side B is the one you keep coming back to.\n\n" +
        "We're a small salon with a good stereo. We take our time, keep the lights low and listen before we pick up the scissors: how your hair falls when you leave it alone, what you do with it on a Tuesday, what you've always wanted to try.\n\n" +
        "Coils, curls, waves, straight, gray, grown-out, freshly bleached. Bring it as it is. Talk the whole time or don't say a word. And if you want to choose the next record, you can.",
      image: photo("1751133336386-c6a322ea4d35"),
      facts: [
        { value: "3 chairs", label: "so the room never gets loud" },
        { value: "All textures", label: "from pin-straight to tight coils" },
        { value: "Your pick", label: "choose a record when you sit down" },
        { value: "Quiet is fine", label: "tell us when you book" },
      ],
    },
    team: {
      heading: "On the bill",
      intro: "Book the person you love, or book the service and we'll match you with whoever suits it best.",
    },
    reviews: {
      heading: "What people hum on the way out",
      items: [
        {
          quote: "I asked for the same cut I always get. We talked for ten minutes and I left with the one I should have been getting all along.",
          name: "Simone A.",
          source: "Google",
          rating: "5",
        },
        { quote: "Nobody rushed me and nobody made me small-talk. My curls have never sat this well.", name: "Theo L.", source: "Instagram" },
        { quote: "Mira fixed two years of box dye without once making me feel bad about it.", name: "Carla V.", source: "Google", rating: "5" },
      ],
    },
    faqs: {
      heading: "Before you sit down",
      items: [
        {
          question: "How should I wear my hair to the appointment?",
          answer: "The way you usually do. For a dry curl cut, come with it clean, dry and loose, so we can see your pattern.",
        },
        {
          question: "Do I need a patch test for color?",
          answer: "Yes. Every color service needs a quick patch test at least 48 hours ahead. Stop by, or message us to arrange it.",
        },
        {
          question: "I don't like to chat. Is that all right?",
          answer: "Of course. Add a note when you book and we'll let the record do the talking.",
        },
        { question: "Do you take a deposit?", answer: "Only for appointments over two hours. It comes off your bill on the day." },
        {
          question: "What if I need to change my appointment?",
          answer: "Use the link in your confirmation email. Changes are free up to 48 hours before your appointment.",
        },
      ],
    },
    visit: {
      heading: "Find the door",
      directions: "In the Bywater, on the corner with the plum-colored door. Street parking on the block, and a level entrance from the sidewalk.",
      showMap: true,
    },
    contact: {
      heading: "Drop us a line",
      intro: "Not sure what to book, or planning a big change? Tell us about your hair and we'll write back.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
    },
    booking: {
      heading: "Your chair is under the light.",
      body: "Pick a service, a stylist and a time. It takes about a minute.",
      ctaLabel: "Book a chair",
    },
    seo: {
      description: "Side B Hair Club is a hair salon in the Bywater, New Orleans: cuts, color and styling for every texture.",
    },
  };

  // Services, prices, hours, team and policies: the Atelier demo's, re-keyed.
  const base = atelierDemo();
  const rekey = (id: string) => id.replace(/^at-/, "sb-");
  const servicePhotos: Record<string, string> = {
    "at-cut1": photo("1780071611689-55d7b5ace40a"),
    "at-bl1": photo("1775900049268-e08103199101"),
    "at-cu1": photo("1787652883101-cbf4dc92a9bb"),
  };
  const bios: Record<string, string> = {
    "at-p1": "Cuts curls dry, shape first. Will ask what you do with your hair on an ordinary morning, and listen to the answer.",
    "at-p2": "Paints color by hand and plans how it will grow out before the first stroke.",
    "at-p3": "Rich brunettes, soft glosses and careful corrections. Likes a long plan more than a quick fix.",
  };

  const data: SiteData = {
    business: demoBusiness("side-b", "Side B Hair Club", content),
    categories: base.categories.filter((item) => item.id !== "at-ext").map((item) => ({ ...item, id: rekey(item.id) })),
    services: base.services
      .filter((item) => item.categoryId !== "at-ext")
      .map((item) => ({
        ...item,
        id: rekey(item.id),
        categoryId: item.categoryId ? rekey(item.categoryId) : item.categoryId,
        imageUrl: servicePhotos[item.id] ?? "",
      })),
    staff: base.staff
      .filter((item) => bios[item.id])
      .map((item) => ({ ...item, id: rekey(item.id), bio: bios[item.id], photoUrl: "", serviceIds: item.serviceIds.map(rekey) })),
    hours: base.hours,
    products: [],
  };
  data.business.email = "hello@sidebhairclub.example";
  data.business.phone = "(504) 555-0163";
  data.business.address = { line1: "3118 Dauphine St", line2: "", city: "New Orleans, LA", postcode: "70117", country: "US" };
  data.business.timezone = "America/Chicago";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText = base.business.policiesText;
  return data;
}

/**
 * Take One demo: "Take One Hair Studio", a fictional salon in Atlanta,
 * Georgia. Services, prices, hours, team and policies are the Atelier demo's,
 * re-keyed. Everything else is sample content: contact details are fictional
 * (555 number, .example email), and the facts and reviews are invented
 * placeholders that the template labels as samples wherever they show. The
 * team has no photos on purpose, so no stock face stands in for a stylist.
 * Photos are free-licence Unsplash images (Unsplash License; Unsplash+
 * excluded) served from Unsplash's CDN, none shared with another demo.
 */
function takeOneDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#ff9fb2", accentColor: "#b3ccb0", font: "elegant", footerColor: "#0d1d1a" },
    hero: {
      tagline: "Cuts, styling and color in Atlanta, GA",
      headline: "Your hair, in its best light.",
      subheadline: "Come in with a photo, a half-formed idea or no idea at all. We'll work out the shape, the color and the next step together.",
      image: photo("1579186164749-6ea433819b79"),
      ctaLabel: "Book a chair",
    },
    about: {
      heading: "You bring the character.",
      body:
        "We start every appointment the same way: a chair, a good light and a conversation about you.\n\n" +
        "What do you do all day? How long do you really spend on your hair? What did you love about it once, and what are you tired of? The answers shape the cut more than any reference photo.\n\n" +
        "Then we get to work, and you're part of it the whole way through. We'll show you what we see, stop when you want to look, and talk you through keeping it going at home.",
      image: photo("1694215685811-62b2972e3f68"),
      facts: [
        { value: "Every texture", label: "straight, wavy, curly and coily" },
        { value: "Talk first", label: "every visit opens with a consultation" },
        { value: "One client", label: "at a time, per stylist" },
        { value: "No house style", label: "the look starts with you" },
      ],
    },
    services: {
      heading: "Services and prices",
      intro: "Every appointment includes a consultation and a finish. Longer or denser hair can take more time, and we'll always confirm the price before we start.",
    },
    team: {
      heading: "With hair by",
      intro: "Book the stylist you want, or book the service and we'll pair you up.",
    },
    gallery: {
      heading: "Selected takes",
      images: [
        { image: photo("1613760813498-b3747bb4b90d"), caption: "Loose curls, shaken out" },
        { image: photo("1598363576971-69666ab1130a"), caption: "Full, rounded afro" },
        { image: photo("1693434361986-6c169ce1eb41"), caption: "Long silver, kept long" },
        { image: photo("1784148212007-f7364da25f90"), caption: "Braids with a center part" },
        { image: photo("1510364966834-1c2f9fd921d7"), caption: "Copper curls" },
        { image: photo("1702906134732-07406db7391d"), caption: "Short crop, textured on top" },
        { image: photo("1524323405946-0f2c1e68f168"), caption: "Honey lengths in motion" },
        { image: photo("1790065478614-5cfd1980f1d1"), caption: "Picked-out afro" },
        { image: photo("1523598455533-144bae6cf56e"), caption: "Tight curls, tapered sides" },
        { image: photo("1788500657842-fcfbdc7331e5"), caption: "Long braids, worn half up" },
        { image: photo("1599651515421-43a8e7dbf212"), caption: "Shoulder-length curls" },
        { image: photo("1614595198554-9e8ef1c50171"), caption: "Long curls in profile" },
      ],
    },
    reviews: {
      heading: "What people say in the chair",
      items: [
        {
          quote: "I said I wanted something different and couldn't explain what. Forty minutes later I was looking at it.",
          name: "Imani L.",
          source: "Google",
          rating: "5",
        },
        { quote: "They asked how I wear my hair on a Tuesday, not on my best day. That's why it still works.", name: "Theo B.", source: "Google", rating: "5" },
        { quote: "The curl cut held its shape for months, and I finally know how to dry it.", name: "Renata C.", source: "Instagram" },
      ],
    },
    booking: {
      heading: "Ready when you are.",
      body: "Pick a service, a stylist and a time. If you're not sure what to book, send us a message and we'll plan it with you.",
      ctaLabel: "Book a chair",
    },
    faqs: {
      heading: "Before you sit down",
      items: [
        {
          question: "What should I bring?",
          answer: "Photos help, including ones you don't like. Come with your hair the way you usually wear it, so we can see how it falls.",
        },
        {
          question: "Do you work with my hair type?",
          answer: "Yes. We cut, color and style straight, wavy, curly and coily hair. If you're not sure which service fits, send us a message with a photo.",
        },
        {
          question: "Do I need a consultation first?",
          answer: "Not for cuts, styling or treatments. For extensions or color correction, start with a consultation so we can plan the time and price properly.",
        },
        { question: "Do you take a deposit?", answer: "Only for appointments over two hours, such as balayage and braids. The deposit comes off your final bill." },
        {
          question: "How do I reschedule?",
          answer: "Use the link in your confirmation email, or give us a call. Changes are free up to 48 hours before your appointment.",
        },
      ],
    },
    visit: {
      heading: "Find the studio",
      directions: "On Edgewood Avenue. There's street parking along the block and a step-free entrance.",
      showMap: true,
    },
    contact: {
      heading: "Tell us what you have in mind",
      intro: "A big change, a question about color, or a look for a particular day. Send a few lines and we'll write back.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
    },
    seo: {
      description: "Take One Hair Studio is an independent salon in Atlanta, Georgia, for expressive, personal cuts, styling and color.",
    },
  };

  // Services, prices, hours, team and policies: the Atelier demo's, re-keyed.
  const base = atelierDemo();
  const rekey = (id: string) => id.replace(/^at-/, "to-");
  const servicePhotos: Record<string, string> = {
    "at-cut1": photo("1619464156591-1cdab1222928"),
    "at-col2": photo("1725221904479-9b196e4b0d67"),
    "at-bl1": photo("1567582173070-228d1cd84c72"),
    "at-cu1": photo("1596921393429-5ff36c7f5d8d"),
    "at-ex3": photo("1788500657746-62783573819c"),
  };
  // The Atelier bios without their dates and years of experience.
  const bios: Record<string, string> = {
    "at-p1": "Cuts curls dry, shape first, and keeps Saturdays for curl cuts.",
    "at-p2": "Hand-painted color that grows out softly.",
  };

  const data: SiteData = {
    business: demoBusiness("take-one", "Take One Hair Studio", content),
    categories: base.categories.map((item) => ({ ...item, id: rekey(item.id) })),
    services: base.services.map((item) => ({
      ...item,
      id: rekey(item.id),
      categoryId: item.categoryId ? rekey(item.categoryId) : item.categoryId,
      imageUrl: servicePhotos[item.id] ?? "",
    })),
    staff: base.staff.map((item) => ({
      ...item,
      id: rekey(item.id),
      bio: bios[item.id] ?? item.bio,
      photoUrl: "",
      serviceIds: item.serviceIds.map(rekey),
    })),
    hours: base.hours,
    products: [],
  };
  data.business.email = "hello@takeonehair.example";
  data.business.phone = "(404) 555-0163";
  data.business.address = { line1: "555 Edgewood Ave SE", line2: "", city: "Atlanta, GA", postcode: "30312", country: "US" };
  data.business.timezone = "America/New_York";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText = base.business.policiesText;
  return data;
}

/**
 * Soft Kiln demo: "Soft Kiln Nail Studio", a fictional nail studio in
 * Asheville, North Carolina. Its services, times, prices, opening hours, team
 * names and policies are the Sundown Club demo's (the shared nail studio
 * sample data), re-keyed. Only wording that belongs to that swim club is
 * plainer here, and builder gel is called structured gel. Contact details are
 * fictional (sample street, 555 number, .example email). Facts only restate
 * the demo's own data; reviews are invented placeholders the template labels
 * as samples. The team has no photos on purpose: the template shows stamped
 * initials, so no stock face stands in for a real nail tech. Photos are
 * free-licence Unsplash images (Unsplash License; Unsplash+ excluded) served
 * from Unsplash's CDN, none shared with another demo.
 */
function softKilnDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#1f3aa3", accentColor: "#a9d6cb", font: "elegant", footerColor: "#d39c84" },
    hero: {
      tagline: "Nail studio in Asheville, North Carolina",
      headline: "Color with some depth to it.",
      subheadline: "Manicures, pedicures, structured gel and hand-painted nail art, shaped one hand at a time.",
      image: photo("1772322586634-9867476143b9"),
      ctaLabel: "Book a visit",
    },
    services: {
      heading: "The studio menu",
      intro: "Every service includes shaping, cuticle care and your choice of color. Nail art is priced per set, and we'll always confirm the price before we start.",
    },
    gallery: {
      heading: "Fresh off the shelf",
      images: [
        { image: photo("1633955726992-2b7c0d2d2a69"), caption: "Pearl white, soft square" },
        { image: photo("1771441580126-748bff7a9565"), caption: "Chartreuse with a chrome finish" },
        { image: photo("1587393794661-ef05657e10b9"), caption: "Bottle green, left matte" },
        { image: photo("1741886417668-1ad70933f85e"), caption: "High-gloss red" },
        { image: photo("1604654894610-df63bc536371"), caption: "Black and tortoiseshell" },
        { image: photo("1769687209448-025548dfca8b"), caption: "Milky marble with gold dots" },
        { image: photo("1584566006505-8923576e70d4"), caption: "Leaf green, kept short" },
        { image: photo("1777287852699-9e818bf236f7"), caption: "Gray cat-eye with raised detail" },
      ],
    },
    about: {
      heading: "Shape first. Then color.",
      body:
        "A good glaze can't save a badly made pot. Nails are the same, so we start with the shape: what suits your hands, what you do with them all day, and how long you'd like it to last.\n\n" +
        "Then we get to the finish. Glossy or matte, one flat color or something painted by hand with a very small brush. Bring a picture, a scrap of fabric or your favorite mug and we'll work from that.\n\n" +
        "We book one person at a time with each nail tech, so nobody is hurrying you out of the chair.",
      image: photo("1588253293138-ed5da9c55b12"),
      facts: [
        { value: "3", label: "nail techs, each with their own specialty" },
        { value: "7 days", label: "open every day of the week" },
        { value: "Free", label: "nail art consultations" },
        { value: "24 hours", label: "notice to move your visit for free" },
      ],
    },
    team: {
      heading: "Made by hand, by these three",
      intro: "Book the nail tech whose work you like, or book the service and we'll match you with whoever's free.",
    },
    reviews: {
      heading: "What clients say",
      items: [
        {
          quote: "I brought in a chip of a broken bowl and asked for that exact blue. That's the exact blue.",
          name: "Nora B.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "First gel set I've had that suits hands that work for a living. Three weeks of gardening and not one chip.",
          name: "Teresa M.",
          source: "Google",
          rating: "5",
        },
        {
          quote: "Quiet room, careful hands, and they talked me into matte. I'm a matte person now.",
          name: "Ade O.",
          source: "Instagram",
        },
      ],
    },
    faqs: {
      heading: "Good to know",
      items: [
        {
          question: "What is structured gel?",
          answer: "A thicker gel that's built up over your own nail to give it strength and a smooth curve. It's a good choice if your nails bend or break, and there are no tips involved.",
        },
        {
          question: "How long does gel last?",
          answer: "Usually two to three weeks. Come back for a removal rather than picking at it, so your nails stay in good shape for the next set.",
        },
        {
          question: "Can I bring my own design?",
          answer: "Please do. Simple art is priced per set. For detailed hand-painting, book a free nail art consultation first and we'll plan the design, time and price with you.",
        },
        {
          question: "Do you take a deposit?",
          answer: "Only for extension sets and group bookings. The deposit comes off your final bill.",
        },
        {
          question: "How do I reschedule?",
          answer: "Use the link in your confirmation email, or call us. Changes are free up to 24 hours before your appointment.",
        },
      ],
    },
    visit: {
      heading: "Find the studio",
      directions: "Step-free entrance from the street. Please arrive with bare nails, or add a removal when you book.",
      showMap: true,
    },
    contact: {
      heading: "Have something in mind?",
      intro: "Describe the color, the shape or the idea, and we'll tell you which service to book.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
    },
    booking: {
      heading: "Pick a finish. We'll do the rest.",
      body: "Choose a service, a nail tech and a time. It takes about a minute.",
      ctaLabel: "Book a visit",
    },
    seo: {
      description: "Soft Kiln is a nail studio in Asheville, North Carolina, for manicures, pedicures, structured gel and custom nail art.",
    },
  };

  const source = sundownClubDemo();
  const rekey = (id: string) => id.replace(/^sc-/, "sk-");
  // Same services, times and prices; only the swim club's wording changes.
  const wording: Record<string, Partial<Service>> = {
    "sc-m1": { name: "Classic manicure", description: "Shape, cuticle care and a classic polish in any shade.", imageUrl: photo("1660241657459-554031137e4f") },
    "sc-p1": { name: "Classic pedicure", imageUrl: photo("1668237150532-945907c2450d") },
    "sc-p3": { name: "Deluxe pedicure", description: "Everything in the classic, plus a mask, hot towels and paraffin." },
    "sc-g1": { imageUrl: photo("1772983149677-3b47a14f2fe9") },
    "sc-g2": { name: "Structured gel overlay" },
    "sc-a1": { description: "Dots, stripes, tips or a fine line. Add it to any manicure.", imageUrl: photo("1772322586785-3a34772cbc61") },
  };
  const bios: Record<string, string> = {
    "sc-p1": "Paints the detailed sets, freehand. Happiest with a tiny brush and a big idea.",
    "sc-p2": "Unhurried classics, for hands and feet. Known for the longest massages in the studio.",
    "sc-p3": "Builds gel that lasts and shapes it to suit your hands. Ask about soft square.",
  };

  const data: SiteData = {
    ...source,
    business: demoBusiness("soft-kiln", "Soft Kiln Nail Studio", content),
    categories: source.categories.map((item) => ({ ...item, id: rekey(item.id), name: item.id === "sc-gel" ? "Structured gel" : item.id === "sc-extra" ? "Extras" : item.name })),
    services: source.services.map((item) => ({ ...item, imageUrl: "", ...wording[item.id], id: rekey(item.id), categoryId: item.categoryId ? rekey(item.categoryId) : null })),
    staff: source.staff.map((item) => ({ ...item, id: rekey(item.id), bio: bios[item.id] ?? item.bio, serviceIds: item.serviceIds.map(rekey) })),
  };
  data.business.email = "hello@softkiln.example";
  data.business.phone = "(828) 555-0142";
  data.business.address = { line1: "100 Sample Street", line2: "", city: "Asheville, NC", postcode: "28801", country: "US" };
  data.business.timezone = "America/New_York";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText = source.business.policiesText;
  return data;
}

/**
 * Fresh Pair demo: "Fresh Pair Nail Studio", a fictional nail studio in Los
 * Angeles, California. The menu, prices, times, team names and hours come
 * from the Sundown Club demo (our one nail menu), with its resort names
 * swapped for plain ones, so no new prices are made up here. The address is
 * not a real street, the phone is a 555 number and the email is .example;
 * facts and reviews are placeholders the template labels as samples. The
 * team has no photos on purpose, so no stock face stands in for a nail tech.
 * Photos are free-license Unsplash images (Unsplash+ excluded), none shared
 * with another demo.
 */
function freshPairDemo(): SiteData {
  const base = sundownClubDemo();
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const rekey = (id: string) => id.replace(/^sc-/, "fp-");
  const content: SiteContent = {
    brand: { primaryColor: "#ff5a1f", accentColor: "#007a4d", font: "elegant", footerColor: "#17130f" },
    hero: {
      tagline: "Nail studio in Los Angeles, CA",
      headline: "Your next set, your colorway.",
      subheadline: "Clean manicures, gel extensions and custom nail art, built around your hands and your style.",
      image: photo("1754951661104-2a13d50d4741"),
      ctaLabel: "Book a set",
    },
    gallery: {
      heading: "Fresh off the bench",
      images: [
        { image: photo("1772322586649-fc11154e76b9"), caption: "Matte pink, short and square" },
        { image: photo("1720343409646-960f6dcccae3"), caption: "Brick red and white, hand-painted stilettos" },
        { image: photo("1777287216954-2b4b22bb6bf2"), caption: "Rose chrome with sculpted silver" },
        { image: photo("1758178309407-6562d1687b01"), caption: "Turquoise tips on long squares" },
        { image: photo("1688583417770-ff6cc18071dc"), caption: "Pastel chrome on natural nails" },
        { image: photo("1777287852750-53eb2ca506e9"), caption: "Burgundy fades with white linework" },
        { image: photo("1615948995459-7ae7f04c5cba"), caption: "Extra-long nude coffins" },
        { image: photo("1696342000662-dc2417d34692"), caption: "Blue marble, almond shape" },
        { image: photo("1606168054091-74617220d1db"), caption: "Emerald with one gold accent" },
      ],
    },
    services: {
      heading: "Start your set",
      intro: "Pick a service to see its time, its price and who does it. Every price is on this list, and we'll confirm yours before we start.",
    },
    about: {
      heading: "Made to fit you",
      body:
        "Fresh Pair is a nail studio for people who treat their nails as part of the outfit.\n\n" +
        "Bring a photo, a fabric, a favorite pair of shoes or just a mood. We'll talk through shape, length and finish, pull colors together, and work out a design that suits your hands and your week.\n\n" +
        "Some days that's one clean coat of polish. Other days it's ten tiny paintings. Both get the same care.",
      image: photo("1644203541701-c67c866fd42a"),
      facts: [
        { value: "1 to 1", label: "one nail tech for your whole visit" },
        { value: "By hand", label: "every line of nail art is painted here" },
        { value: "Any length", label: "from natural nails to long extensions" },
        { value: "7 days", label: "open every day of the week" },
      ],
    },
    team: {
      heading: "The people at the bench",
      intro: "Book the nail tech whose work you like, or pick a service and we'll match you with whoever's free.",
    },
    reviews: {
      heading: "Worn and loved",
      items: [
        { quote: "I brought in a jacket and left with nails that matched the lining. Already planning the next set.", name: "Tasha B.", source: "Google", rating: "5" },
        { quote: "Clean shape, no lifting, and they talked me out of a length I would have regretted.", name: "Elena R.", source: "Yelp", rating: "5" },
        { quote: "Short, simple, one color. They treated it like it mattered just as much as the big art sets.", name: "Min-ji L.", source: "Google", rating: "5" },
      ],
    },
    faqs: {
      heading: "Before you book",
      items: [
        { question: "I have an idea but no design. Is that okay?", answer: "Yes. Bring a photo, a color or an outfit, or book a nail art consultation and we'll plan the design, time and price with you." },
        { question: "How do I book art with a manicure?", answer: "Book your manicure or extensions, then tell us about the art in the notes. We'll make sure there's enough time." },
        { question: "How long does gel last?", answer: "Usually two to three weeks. Come back for a removal or a fill rather than peeling it, which takes your own nail with it." },
        { question: "What should I do before I arrive?", answer: "Come with bare nails if you can, or add a removal to your booking so we have time to do it gently." },
        { question: "How do I change my appointment?", answer: "Use the link in your confirmation email, or call us. Changes are free up to 24 hours before." },
      ],
    },
    visit: {
      heading: "Come by the studio",
      directions: "Street parking out front, with a step-free entrance. This is a sample address for the demo.",
      showMap: true,
    },
    contact: {
      heading: "Tell us what you're thinking",
      intro: "Planning a detailed set, a group visit or something for a shoot? Send the idea over and we'll write back.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
    },
    booking: {
      heading: "Ready for a fresh pair?",
      body: "Pick a service, a nail tech and a time. It takes about a minute.",
      ctaLabel: "Book a set",
    },
    seo: {
      description: "Fresh Pair is a nail studio in Los Angeles, California, for manicures, gel extensions and custom nail art.",
    },
  };

  // The same services, without the swim club's names for them.
  const services: Record<string, Partial<Service>> = {
    "sc-m1": { name: "Classic manicure", description: "Shape, cuticle care and a classic polish in the color you choose." },
    "sc-p1": { name: "Classic pedicure" },
    "sc-p3": { name: "Deluxe pedicure", description: "Everything in the classic, plus a mask, hot towels and paraffin." },
    "sc-a1": { description: "Dots, stripes, tips, small shapes. Add it to any manicure." },
  };
  const servicePhotos: Record<string, string> = {
    "sc-m1": photo("1753285310651-6974a839c992"),
    "sc-g1": photo("1615948995459-7ae7f04c5cba"),
    "sc-g2": photo("1688583417770-ff6cc18071dc"),
    "sc-a2": photo("1720343409646-960f6dcccae3"),
    "sc-a3": photo("1777287216954-2b4b22bb6bf2"),
  };
  const bios: Record<string, string> = {
    "sc-p1": "Paints the detailed sets. Likes a reference photo, a strange color pairing and a very small brush.",
    "sc-p2": "Clean shapes, careful cuticle work and a finish that sits perfectly flat. Start here for the classics.",
    "sc-p3": "Builds extensions to suit your hands, not just the photo. Ask about soft squares.",
  };

  const data: SiteData = {
    business: demoBusiness("fresh-pair", "Fresh Pair Nail Studio", content),
    categories: base.categories.map((item) => ({ ...item, id: rekey(item.id), name: item.id === "sc-extra" ? "Add-ons" : item.name })),
    services: base.services.map((item) => ({
      ...item,
      ...services[item.id],
      id: rekey(item.id),
      categoryId: item.categoryId ? rekey(item.categoryId) : item.categoryId,
      imageUrl: servicePhotos[item.id] ?? "",
    })),
    staff: base.staff.map((item) => ({ ...item, id: rekey(item.id), bio: bios[item.id] ?? item.bio, serviceIds: item.serviceIds.map(rekey) })),
    hours: base.hours,
    products: [],
  };
  data.business.email = "hello@freshpairnails.example";
  data.business.phone = "(213) 555-0126";
  data.business.address = { line1: "1234 Sample Street", line2: "", city: "Los Angeles, CA", postcode: "90000", country: "US" };
  data.business.timezone = "America/Los_Angeles";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText = base.business.policiesText;
  return data;
}

/**
 * Petal Press demo: "Petal Press Nail Studio", a fictional nail studio in
 * Philadelphia. Services, prices, times, hours, team names and policies are
 * the Sundown Club demo's (the shared nail studio sample data), re-keyed;
 * only its resort wording is swapped for plain names. Everything else is
 * sample content: contact details are fictional (555 number, .example email),
 * and the facts and reviews are invented placeholders that the template labels
 * as samples wherever they show. The team has no photos on purpose, so no
 * stock face stands in for a nail artist. Photos are free-license Unsplash
 * images (Unsplash License; Unsplash+ excluded) served from Unsplash's CDN,
 * none shared with another demo.
 */
function petalPressDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#f2553d", accentColor: "#ffb01f", font: "elegant", footerColor: "#221c1a" },
    hero: {
      tagline: "Nail art studio in Philadelphia, PA",
      headline: "Flowers you can wear.",
      subheadline: "Manicures, pedicures and hand-painted nail art. Bring a favorite flower, a color or a blurry screenshot, and we'll draw it to fit.",
      image: photo("1561158317-757a4631770e"),
      ctaLabel: "Book a visit",
    },
    about: {
      heading: "Run like a little print shop.",
      body:
        "A printmaker looks hard at a flower, then works out how few marks it needs. That's how we think about nails.\n\n" +
        "Sit down with us and we'll talk about what you like: big petals or tiny sprigs, two colors or ten, one accent nail or all of them. We sketch first, so you can change your mind while it's still on paper.\n\n" +
        "Then we shape, prep and paint, one petal at a time. And if today is a plain gloss day, we'll give that the same care.",
      image: photo("1590704634609-ba8981706635"),
      facts: [
        { value: "Sketch first", label: "see the design before we paint it" },
        { value: "Every shape", label: "short, long, square or almond" },
        { value: "By hand", label: "every design painted at the table" },
        { value: "Plain is fine", label: "a glossy single color counts too" },
      ],
    },
    services: {
      heading: "Pick a packet.",
      intro: "Every service includes shaping, cuticle care and your choice of color. Nail art is priced per set, and we'll always confirm the price before we start.",
    },
    team: {
      heading: "The hands behind it",
      intro: "Book the nail artist you want, or book the service and we'll pair you with whoever's free.",
    },
    gallery: {
      heading: "Fresh off the table",
      images: [
        { image: photo("1792776043465-bfa9d2bf8881"), caption: "Leaf green marble, long almond" },
        { image: `${photo("1638668518908-7014917e4507")}&ar=1:1&crop=focalpoint&fp-x=0.62&fp-y=0.3&fp-z=1.7`, caption: "Classic red, short" },
        { image: photo("1712431961924-cea68757383d"), caption: "Short navy gloss" },
        { image: photo("1697771662409-e670b8aa2bdb"), caption: "Pink and white swirls" },
        { image: photo("1704757671022-e023c45c9d2f"), caption: "Soft French fade, almond" },
        { image: photo("1628944622618-ed34e6183780"), caption: "Turquoise, all ten" },
        { image: photo("1780402695873-d3053ee43f11"), caption: "Raised flowers on long stilettos" },
        { image: photo("1634819088706-b660a7aa48b0"), caption: "Marigold and gray, short and round" },
        { image: photo("1605106114134-ee186f1c8ca6"), caption: "Dark plum, short" },
        { image: photo("1745540979972-8913a315d48b"), caption: "Pale pink with henna" },
      ],
    },
    reviews: {
      heading: "Good impressions",
      items: [
        {
          quote: "I brought in a pressed poppy from my grandmother's garden. They sketched it on a card, then painted it across four nails.",
          name: "Renee A.",
          source: "Google",
          rating: "5",
        },
        { quote: "Nobody rushed me through choosing. We tried three oranges before we found the one.", name: "Tasha M.", source: "Google", rating: "5" },
        { quote: "I only wanted plain red. It was the neatest plain red I've ever had.", name: "Colleen D.", source: "Instagram" },
      ],
    },
    booking: {
      heading: "What's in bloom?",
      body: "Choose a service, a nail artist and a time. If your idea needs a chat first, book a nail art consultation.",
      ctaLabel: "Book a visit",
    },
    faqs: {
      heading: "Before you sit down",
      items: [
        {
          question: "Can I bring my own design?",
          answer: "Please do. A photo, a sketch or an actual flower all work. For detailed hand-painting, book a nail art consultation first so we can plan the time and price.",
        },
        { question: "Do I have to get flowers?", answer: "Not at all. Plain color, French tips, chrome and abstract art are all on the menu." },
        {
          question: "How long does gel last?",
          answer: "Usually two to three weeks. When you're ready for a change, come back for a removal so we can take it off gently.",
        },
        { question: "Do you take a deposit?", answer: "Only for extension sets and group bookings. The deposit comes off your final bill." },
        {
          question: "How do I reschedule?",
          answer: "Use the link in your confirmation email, or call us. Changes are free up to 24 hours before your appointment.",
        },
      ],
    },
    visit: {
      heading: "Come and see us",
      directions: "Look for the marigolds in the window. There's street parking on the block and a step-free entrance.",
      showMap: true,
    },
    contact: {
      heading: "Tell us what you're picturing",
      intro: "A bouquet to match, a group visit, a flower we've never painted. Send a few lines and we'll write back.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
    },
    seo: {
      description: "Petal Press is an independent nail studio in Philadelphia, Pennsylvania, for manicures, pedicures and hand-painted floral nail art.",
    },
  };

  /** A 4:5 crop for the packets, centred on the nails (x and y are 0-1 across and down the photo). */
  const crop = (id: string, x: number, y: number, zoom: number) => `${photo(id)}&ar=4:5&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${zoom}`;

  // Services, prices, hours, team and policies: the Sundown Club demo's, re-keyed.
  const base = sundownClubDemo();
  const rekey = (id: string) => id.replace(/^sc-/, "pp-");
  const servicePhotos: Record<string, string> = {
    "sc-m1": crop("1580889935231-c54ff59132f0", 0.6, 0.42, 1.7),
    "sc-p1": crop("1519415510236-718bdfcd89c8", 0.25, 0.5, 1.15),
    "sc-g1": crop("1653849055796-58f6a0ce7770", 0.78, 0.45, 1.5),
    "sc-a1": crop("1752548347766-876b7e66a403", 0.44, 0.5, 1.2),
    "sc-x3": crop("1790220324053-32194b82e0fe", 0.46, 0.38, 1.6),
  };
  // Same services, without the swim-club wording.
  const reworded: Record<string, Partial<Service>> = {
    "sc-m1": { name: "Classic manicure" },
    "sc-p1": { name: "Classic pedicure" },
    "sc-p3": { name: "Deluxe pedicure", description: "Everything in the classic, plus a mask, hot towels and paraffin." },
    "sc-a1": { description: "Dots, stripes, tips, a little daisy. Add it to any manicure." },
  };
  const people: Record<string, { role: string; bio: string }> = {
    "sc-p1": { role: "Founder, nail art", bio: "Draws every flower before painting it. Happiest with a tiny brush and a big idea." },
    "sc-p2": { role: "Pedicures and classics", bio: "Neat edges, even color and the longest foot massage in the studio." },
    "sc-p3": { role: "Gel and extensions", bio: "Builds gel sets that last and shapes them to suit your hands. Ask about soft square." },
  };

  const data: SiteData = {
    business: demoBusiness("petal-press", "Petal Press Nail Studio", content),
    categories: base.categories.map((item) => ({ ...item, id: rekey(item.id), name: item.id === "sc-extra" ? "Extras" : item.name })),
    services: base.services.map((item) => ({
      ...item,
      ...reworded[item.id],
      id: rekey(item.id),
      categoryId: item.categoryId ? rekey(item.categoryId) : item.categoryId,
      imageUrl: servicePhotos[item.id] ?? "",
    })),
    staff: base.staff.map((item) => ({ ...item, ...people[item.id], id: rekey(item.id), serviceIds: item.serviceIds.map(rekey) })),
    hours: base.hours,
    products: [],
  };
  data.business.email = "hello@petalpress.example";
  data.business.phone = "(215) 555-0137";
  data.business.address = { line1: "1200 Frankford Ave", line2: "", city: "Philadelphia, PA", postcode: "19125", country: "US" };
  data.business.timezone = "America/New_York";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText = base.business.policiesText;
  return data;
}

/**
 * Platform Eight demo: "Platform Eight Nail Studio", a fictional nail studio
 * in Queens, New York.
 *
 * Services, prices, durations, hours, team names and policies are the
 * Sundown Club demo's (the shared nail studio sample data), with its
 * swim-club service names made plain. Contact details are fictional (an
 * "Example Avenue" address, a 555 number, a .example email). Facts only
 * restate the demo's own data; reviews are invented placeholders the template
 * labels as samples. The team has no photos on purpose, so no stock face
 * stands in for a real nail tech. Photos are free-license Unsplash images
 * (Unsplash License; Unsplash+ excluded) served from Unsplash's CDN, none
 * shared with another demo.
 */
function platformEightDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#d3231f", accentColor: "#ffd426", font: "elegant", footerColor: "#15181d" },
    hero: {
      tagline: "Nail studio in Queens, New York",
      headline: "Next stop, great nails.",
      subheadline: "Manicures, pedicures, gel and nail art. Find your service, check the price and book your chair in a minute or two.",
      image: `${photo("1645566369460-35e74c6bc7d7")}&rect=300,260,3540,2360`,
      ctaLabel: "Book now",
    },
    services: {
      heading: "Pick your line",
      intro: "Five lines, every price on the page. Each service includes shaping, cuticle care and your choice of color, and we confirm the price of any nail art before we start.",
    },
    gallery: {
      heading: "Recent arrivals",
      images: [
        { image: photo("1741885179307-403129e9d80b"), caption: "Almond nude set with gold rings" },
        { image: photo("1777287216958-84144739db83"), caption: "Black stilettos with raised chrome art" },
        { image: photo("1767515341175-d4b19ef34ddd"), caption: "Two solid sets: signal blue and red" },
        { image: photo("1596457792485-746d39f1794e"), caption: "Matte blue, short and square" },
        { image: photo("1743594788846-d3fcfe0055d2"), caption: "Soft pink almonds" },
        { image: photo("1688583417770-ff6cc18071dc"), caption: "Pastel chrome, a different shade on each nail" },
        { image: photo("1761848456393-b5ef09c01f62"), caption: "Long nude nails with henna" },
        { image: photo("1643648855057-ceb71f48ace8"), caption: "Hand-lettered red almonds" },
        { image: photo("1754799670410-b282791342c3"), caption: "Tiny hearts on a milky base" },
        { image: photo("1606168054091-74617220d1db"), caption: "Bottle green with one gold accent" },
      ],
    },
    about: {
      heading: "In, out, and well looked after.",
      body:
        "Platform Eight is a neighborhood nail studio for people with somewhere to be.\n\n" +
        "You'll know the price and the time before you sit down. We start when we said we would, take care over the shape and the cuticles, and finish with a set that holds up to a real week.\n\n" +
        "Want the quick polish change? Done. Want the long appointment with art on every nail? We'd love that too.",
      image: photo("1693776529070-2cdea397595b"),
      facts: [
        { value: "7 days", label: "open all week" },
        { value: "15 min", label: "for a polish change" },
        { value: "$30", label: "classic manicure" },
      ],
    },
    team: {
      heading: "Who you'll meet",
      intro: "Book the person you know, or pick a service and take whoever is free first. The markers show which lines each of us works.",
    },
    reviews: {
      heading: "Word gets around",
      items: [
        { quote: "I booked on the way over, sat down on time and was out before my lunch hour ended.", name: "Alina R.", source: "Google", rating: "5" },
        { quote: "The menu told me exactly what I'd pay, and that's what I paid.", name: "Monique T.", source: "Yelp", rating: "5" },
        { quote: "Brought in a screenshot, left with something better. My gel still looked new two weeks later.", name: "Sam P.", source: "Instagram" },
      ],
    },
    faqs: {
      heading: "Before you board",
      items: [
        { question: "Do you take walk-ins?", answer: "Yes, whenever a chair is free. Evenings and weekends fill up first, so booking online is the surest way to get your time." },
        { question: "What if I'm running late?", answer: "Call us. Up to ten minutes is usually fine. After that we may need to shorten the service or find you another time, so the next person isn't kept waiting." },
        { question: "How long does gel last?", answer: "Usually two to three weeks. Book a removal with your next set, or come in for a removal on its own. Please don't peel it." },
        { question: "Can I bring my own design?", answer: "Please do. A photo or a sketch is plenty. For detailed hand-painting, book the free nail art consultation first and we'll agree the design, time and price." },
        { question: "How do I change my appointment?", answer: "Use the link in your confirmation email, or call us. Changes are free up to 24 hours before your appointment." },
      ],
    },
    visit: {
      heading: "Your stop",
      directions: "Look for the black sign with the yellow arrow. We're on the ground floor, with a step-free entrance.",
      showMap: true,
    },
    contact: {
      heading: "Ask at the desk",
      intro: "A group booking, a big nail art idea or a question about a service. Send a few lines and we'll write back.",
      showForm: true,
      instagram: "https://instagram.com/",
      tiktok: "https://tiktok.com/",
    },
    booking: {
      heading: "This way to your chair.",
      body: "Choose a service, a nail tech and a time. You'll get a confirmation by email.",
      ctaLabel: "Book now",
    },
    seo: {
      description: "Platform Eight is a nail studio in Queens, New York, for manicures, pedicures, gel, extensions and nail art, with every price on the page.",
    },
  };

  // Services, prices, hours, team and policies: the Sundown Club demo's, re-keyed.
  const base = sundownClubDemo();
  const rekey = (id: string) => id.replace(/^sc-/, "p8-");
  const plain: Record<string, Partial<Service>> = {
    "sc-m1": { name: "Classic manicure", imageUrl: photo("1664650026748-698eefbdd325") },
    "sc-p1": { name: "Classic pedicure", imageUrl: photo("1762114468465-11f06d38cc33") },
    "sc-p3": { name: "Deluxe pedicure", description: "Everything in the classic, plus a mask, hot towels and paraffin." },
    "sc-g1": { imageUrl: photo("1772322586785-3a34772cbc61") },
    "sc-a1": { imageUrl: photo("1522337660859-02fbefca4702") },
    "sc-x1": { imageUrl: photo("1775500835259-d3b3f6d6e2f2") },
  };
  const categoryNames: Record<string, string> = { "sc-extra": "Add-ons" };
  const roles: Record<string, string> = { "sc-p1": "Founder, nail art" };
  const bios: Record<string, string> = {
    "sc-p1": "Paints the small, detailed sets. Happiest with a tiny brush and a big idea.",
    "sc-p2": "Keeps the pedicure chairs running on time, and never rushes the massage.",
    "sc-p3": "Builds gel sets that last and shapes them to suit your hands.",
  };

  const data: SiteData = {
    business: demoBusiness("platform-eight", "Platform Eight Nail Studio", content),
    categories: base.categories.map((item) => ({ ...item, id: rekey(item.id), name: categoryNames[item.id] ?? item.name })),
    services: base.services.map((item) => ({
      ...item,
      imageUrl: "",
      ...plain[item.id],
      id: rekey(item.id),
      categoryId: item.categoryId ? rekey(item.categoryId) : item.categoryId,
    })),
    staff: base.staff.map((item) => ({
      ...item,
      id: rekey(item.id),
      role: roles[item.id] ?? item.role,
      bio: bios[item.id] ?? item.bio,
      photoUrl: "",
      serviceIds: item.serviceIds.map(rekey),
    })),
    hours: base.hours,
    products: [],
  };
  data.business.email = "hello@platformeight.example";
  data.business.phone = "(718) 555-0188";
  data.business.address = { line1: "800 Example Avenue", line2: "", city: "Queens, NY", postcode: "11100", country: "US" };
  data.business.timezone = "America/New_York";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText = base.business.policiesText;
  return data;
}

/** Pivot Nail Studio is a fictional movement-led nail studio in Richmond, VA. */
function pivotDemo(): SiteData {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop`;
  const content: SiteContent = {
    brand: { primaryColor: "#28142d", accentColor: "#d5ef55", font: "modern" },
    hero: {
      tagline: "NAIL STUDIO · RICHMOND, VA",
      headline: "A good set changes your angle.",
      subheadline: "Thoughtful nail care and considered color, made for wherever you’re headed next.",
      image: `${photo("1604654894610-df63bc536371")}&w=1800&h=2000&fit=crop`,
      ctaLabel: "Book an appointment",
    },
    services: { heading: "Find your next move.", intro: "A clean shape, a fresh color, or something all your own. Here’s where to start." },
    gallery: {
      heading: "The details make it.",
      images: [
        { image: photo("1632345031435-8727f6897d53"), caption: "Quiet color, precise shape" },
        { image: photo("1610992015732-2449b76344bc"), caption: "A small shift in tone" },
        { image: photo("1604902396830-aca29e19b067"), caption: "Gloss with a little edge" },
        { image: photo("1607779097040-26e80aa78e66"), caption: "Soft chrome, clean lines" },
        { image: photo("1519014816548-bf5fe059798b"), caption: "Color in good company" },
        { image: photo("1619946928632-abba916a2ec2"), caption: "Made to move with you" },
      ],
    },
    about: {
      heading: "Good work has a rhythm.",
      body: "Pivot is a neighborhood nail studio for people who like their details considered and their appointment easy.\n\nWe take time with the shape, keep the menu clear, and make space for the look you came in wanting. No rush, no guesswork, just good hands and a little room to move.",
      facts: [{ value: "Richmond", label: "Virginia" }, { value: "One chair", label: "at a time" }],
    },
    team: { heading: "Meet your artists.", intro: "Good hands, good energy, and an eye for the little things." },
    reviews: { heading: "In good company", items: [
      { quote: "Exactly the shape I wanted, and the appointment felt like a real reset in the middle of my week.", name: "Taylor M.", source: "Google", rating: "5" },
      { quote: "A thoughtful little studio. The color and finish were still perfect weeks later.", name: "Morgan L.", source: "Google", rating: "5" },
      { quote: "Easy to book, lovely people, and the cleanest manicure I’ve had in ages.", name: "Jamie R.", source: "Instagram", rating: "5" },
    ] },
    faqs: { heading: "A few quick answers.", items: [
      { question: "Do I need to book ahead?", answer: "Booking ahead is the best way to get the time you want. Choose a service online and we’ll take it from there." },
      { question: "Can I bring a nail art reference?", answer: "Absolutely. Bring a photo or an idea and we’ll talk through timing and price before we begin." },
      { question: "What if I need to change my appointment?", answer: "Use the link in your confirmation email or contact the studio and we’ll help you find another time." },
    ] },
    visit: { heading: "Make your way here", directions: "In the Fan District, a short walk from Broad Street.", showMap: true },
    contact: { heading: "Say hello", intro: "Have a question about a service or a set you have in mind? Get in touch.", showForm: true, instagram: "https://instagram.com/" },
    booking: { heading: "Ready when you are.", body: "Take a little time for yourself. We’ll take care of the details.", ctaLabel: "Book an appointment" },
    seo: { description: "Pivot Nail Studio is an independent nail studio in Richmond, Virginia, offering manicures, pedicures, gel and nail art." },
  };
  const base = sundownClubDemo();
  const rekey = (id: string) => id.replace(/^sc-/, "pv-");
  const data: SiteData = {
    business: demoBusiness("pivot", "Pivot Nail Studio", content),
    categories: base.categories.map((item) => ({ ...item, id: rekey(item.id), name: item.id === "sc-extra" ? "Finishing touches" : item.name })),
    services: base.services.map((item) => ({ ...item, id: rekey(item.id), categoryId: item.categoryId ? rekey(item.categoryId) : item.categoryId, imageUrl: "" })),
    staff: base.staff.map((item, i) => ({ ...item, id: rekey(item.id), name: ["Riley Chen", "Alex Morgan", "Sam Ellis"][i] ?? item.name, role: ["Founder, nail artist", "Manicures and gel", "Pedicures and detail work"][i] ?? item.role, bio: ["Likes a clean silhouette, a good playlist and the tiniest line-work brush.", "Finds the right shape and color for the way you wear your hands.", "Makes a little care and a little extra time part of every visit."][i] ?? item.bio, photoUrl: "", serviceIds: item.serviceIds.map(rekey) })),
    hours: base.hours,
    products: [],
  };
  data.business.email = "hello@pivotnail.example";
  data.business.phone = "(804) 555-0142";
  data.business.address = { line1: "214 West Clay Street", line2: "", city: "Richmond, VA", postcode: "23220", country: "US" };
  data.business.timezone = "America/New_York";
  data.business.bookingUrl = "https://example.com/";
  data.business.policiesText = base.business.policiesText;
  return data;
}

const DEMOS: Record<string, () => SiteData> = {
  atelier: atelierDemo,
  "color-study": colorStudyDemo,
  "curl-assembly": curlAssemblyDemo,
  exhibit: exhibitDemo,
  "fresh-pair": freshPairDemo,
  "petal-press": petalPressDemo,
  pivot: pivotDemo,
  "platform-eight": platformEightDemo,
  lido: lidoDemo,
  luxe: luxeDemo,
  salon: salonDemo,
  "side-b": sideBDemo,
  "soft-kiln": softKilnDemo,
  "sundown-club": sundownClubDemo,
  "take-one": takeOneDemo,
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

/** A real business's site as its template's demo shows it, wherever the owner hasn't made it their own (see template-images.ts). */
export function withTemplate(data: SiteData): SiteData {
  return fillFromTemplate(data, demoSiteData(data.business.templateId));
}

/**
 * What the dashboard editor starts from: the content the site shows (the
 * owner's, over their template's demo), less the demo's invented reviews and
 * facts, so saving a section never turns those into the owner's own claims.
 */
export function contentWithTemplate(business: Business): SiteContent {
  const content = templateContent(business.content ?? {}, demoSiteData(business.templateId).business.content);
  if (!business.content?.reviews && content.reviews) content.reviews = { ...content.reviews, items: [] };
  if (!business.content?.about && content.about) content.about = { ...content.about, facts: [] };
  return content;
}
