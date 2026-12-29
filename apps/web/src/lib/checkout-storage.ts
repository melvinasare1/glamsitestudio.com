import type { CheckoutDetails } from "@glamsite/shared/checkout";

/**
 * What a client has typed at checkout, kept so a refresh or a cancelled
 * payment doesn't lose it. In sessionStorage, not localStorage: a home
 * address shouldn't outlive the tab, least of all on a shared computer.
 */
export type SavedCheckout = {
  /** The same for every attempt at this checkout, so repeats never make a second order. */
  key: string;
  details: Partial<CheckoutDetails>;
};

const storageKey = (slug: string) => `glamsite-checkout:${slug}`;

/** randomUUID only exists on https pages; getRandomValues works on a local http address too. */
function newKey(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

export function readCheckout(slug: string): SavedCheckout {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey(slug)) ?? "null");
    if (typeof saved?.key === "string" && saved.details && typeof saved.details === "object") return saved;
  } catch {
    // Unreadable or blocked storage: start fresh.
  }
  return { key: newKey(), details: {} };
}

export function writeCheckout(slug: string, saved: SavedCheckout): void {
  try {
    sessionStorage.setItem(storageKey(slug), JSON.stringify(saved));
  } catch {
    // Private browsing or a full quota: the details just won't survive a reload.
  }
}

export function clearCheckout(slug: string): void {
  try {
    sessionStorage.removeItem(storageKey(slug));
  } catch {
    // Nothing was saved.
  }
}
