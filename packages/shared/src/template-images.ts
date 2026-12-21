/**
 * A business's site looks exactly like its template's demo until the owner
 * changes something. Nothing is written to the database: the template is
 * laid under the owner's content when a site (or the dashboard editor) is
 * loaded, so whatever the owner saves wins and switching template swaps in
 * the new template's look.
 *
 * - A section the owner has never saved shows the demo's section whole:
 *   words, photos, reviews, questions.
 * - A section the owner has saved keeps their words, but an empty photo slot
 *   still shows the demo's photo, one photo at a time.
 * - Featured treatment tiles always carry the owner's own treatment names.
 * - Never borrowed: logo, contact channels and social links (they would
 *   point at accounts that aren't the business's), team photos (a stranger's
 *   face under a real staff member's name) and products.
 */
import type { ListItem, SiteContent } from "./site-content";
import type { Service, ServiceCategory, SiteData } from "./types";

const filled = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

function hasImage(items: unknown): items is ListItem[] {
  return Array.isArray(items) && items.some((item) => filled((item as ListItem | null)?.image));
}

/** Contact channels belong to one business; the demo's would send messages nowhere. */
const NOT_BORROWED: Partial<Record<keyof SiteContent, string[]>> = {
  brand: ["logo"],
  contact: ["instagram", "tiktok", "facebook", "whatsapp"],
};

/**
 * The owner's content over the template's: unsaved sections come from the
 * demo, saved ones keep the owner's words with demo photos in empty slots.
 * The demo's featured tiles are left out (they name the demo's treatments);
 * fillFromTemplate rebuilds them from the business's own services.
 */
export function templateContent(own: SiteContent, demo: SiteContent): SiteContent {
  const content: SiteContent = { ...own };

  for (const key of Object.keys(demo) as (keyof SiteContent)[]) {
    if (own[key]) continue;
    const section = { ...demo[key] };
    for (const field of NOT_BORROWED[key] ?? []) delete section[field];
    if (key === "services") delete section.highlights;
    content[key] = section;
  }

  const photo = (key: "hero" | "about", field: string) => {
    const value = demo[key]?.[field];
    if (!filled(value) || filled(content[key]?.[field])) return;
    content[key] = { ...(content[key] ?? {}), [field]: value };
  };
  photo("hero", "image");
  photo("hero", "mobileImage");
  photo("about", "image");

  const gallery = demo.gallery?.images;
  if (hasImage(gallery) && !hasImage(content.gallery?.images)) {
    content.gallery = { ...(content.gallery ?? {}), images: gallery };
  }

  return content;
}

/** Services in menu order, the first of each category before the rest (as the templates feature them). */
function featuredOrder(categories: ServiceCategory[], services: Service[]): Service[] {
  const byPosition = <T extends { position: number; name: string }>(a: T, b: T) =>
    a.position - b.position || a.name.localeCompare(b.name);
  const known = new Set(categories.map((category) => category.id));
  const groups = [...categories]
    .sort(byPosition)
    .map((category) => services.filter((service) => service.categoryId === category.id).sort(byPosition));
  const loose = services.filter((service) => !service.categoryId || !known.has(service.categoryId)).sort(byPosition);
  if (loose.length) groups.push(loose);
  const bookable = groups.map((group) => group.filter((service) => service.isVisible && service.isBookable));
  return [...bookable.map((group) => group[0]).filter(Boolean), ...bookable.flatMap((group) => group.slice(1))];
}

/** `data` as its template's demo (`demo`) would show it, wherever the owner hasn't made it their own. */
export function fillFromTemplate(data: SiteData, demo: SiteData): SiteData {
  const own = data.business.content ?? {};
  const theirs = demo.business.content ?? {};
  const content = templateContent(own, theirs);

  // Featured tiles carry the owner's own treatment names with the demo's photos.
  const demoHighlights = Array.isArray(theirs.services?.highlights) ? (theirs.services.highlights as ListItem[]) : [];
  const photos = demoHighlights.map((item) => item.image).filter(filled);
  if (photos.length && !hasImage(own.services?.highlights)) {
    const names = featuredOrder(data.categories, data.services).map((service) => service.name);
    const highlights = names.slice(0, photos.length).map((title, index) => ({ title, image: photos[index] }));
    if (highlights.length) content.services = { ...(content.services ?? {}), highlights };
  }

  const servicePhotos = demo.services.map((service) => service.imageUrl).filter(filled);
  let next = 0;
  const services = servicePhotos.length
    ? data.services.map((service) =>
        filled(service.imageUrl) ? service : { ...service, imageUrl: servicePhotos[next++ % servicePhotos.length] }
      )
    : data.services;

  // Invented reviews and facts are labelled as samples until the owner writes their own.
  const samples: SiteData["samples"] = [];
  if (!own.reviews && Array.isArray(theirs.reviews?.items) && theirs.reviews.items.length) samples.push("reviews");
  if (!own.about && Array.isArray(theirs.about?.facts) && theirs.about.facts.length) samples.push("about");

  return { ...data, services, samples, business: { ...data.business, content } };
}
