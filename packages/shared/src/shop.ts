import type { Product } from "./types";

type LookFields = Pick<Product, "category" | "thumbnailUrl" | "spinFrames">;

/**
 * Which products are "looks" (the figures on a template's try-on ring, like
 * Hair Studio's) and which are add-ons. A look is a wig with something to
 * show: its category mentions "wig" (Wigs, Lace wigs, …) and it has a photo
 * or a 360° spin. Everything else is an add-on.
 */
export function isLookProduct(product: LookFields): boolean {
  return /wig/i.test(product.category) && lookImage(product) !== "";
}

/** The picture that stands on the ring: the product photo, else the spin's front frame. */
export function lookImage(product: Pick<Product, "thumbnailUrl" | "spinFrames">): string {
  return product.thumbnailUrl.trim() || product.spinFrames[0] || "";
}

export function splitLooks<T extends LookFields>(products: T[]): { looks: T[]; addOns: T[] } {
  const looks: T[] = [];
  const addOns: T[] = [];
  for (const product of products) (isLookProduct(product) ? looks : addOns).push(product);
  return { looks, addOns };
}
