/**
 * Every business shows its template's demo photos until the owner uploads
 * their own, one photo at a time. Nothing is written to the database: the
 * fallback is applied when a site is loaded, so an owner's upload always wins
 * and switching template swaps in the new template's photos.
 *
 * Covered: hero and phone photo, about photo, gallery, featured treatment
 * tiles and service photos. Not covered: logo (it's the business's own
 * mark), team photos (a stranger's face under a real staff member's name)
 * and products (a photo has to be of the thing being sold).
 */
import type { ListItem, SiteContent } from "./site-content";
import type { Service, ServiceCategory, SiteData } from "./types";

const filled = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

function hasImage(items: unknown): boolean {
  return Array.isArray(items) && items.some((item) => filled((item as ListItem | null)?.image));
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

/** `data` with every empty photo slot filled from `demo`, the same template's demo site. */
export function fillTemplateImages(data: SiteData, demo: SiteData): SiteData {
  const own = data.business.content ?? {};
  const theirs = demo.business.content ?? {};
  const content: SiteContent = { ...own };

  const scalar = (section: "hero" | "about", field: string) => {
    const value = theirs[section]?.[field];
    if (!filled(value) || filled(own[section]?.[field])) return;
    content[section] = { ...(content[section] ?? {}), [field]: value };
  };
  scalar("hero", "image");
  scalar("hero", "mobileImage");
  scalar("about", "image");

  const demoGallery = theirs.gallery?.images;
  // hasImage() has checked it is a list.
  if (hasImage(demoGallery) && !hasImage(own.gallery?.images)) {
    content.gallery = { ...(content.gallery ?? {}), images: demoGallery as ListItem[] };
  }

  // Featured tiles carry the owner's own treatment names with the demo's photos.
  const demoHighlights = (Array.isArray(theirs.services?.highlights) ? theirs.services.highlights : []) as ListItem[];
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

  return { ...data, services, business: { ...data.business, content } };
}
