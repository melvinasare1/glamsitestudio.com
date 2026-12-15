/**
 * Who operates Glam Site Studios, as shown on /terms and /privacy.
 *
 * TODO before relying on these pages legally: set LEGAL_NAME to the
 * registered business name (for example "Glam Site Studios Ltd") and
 * LEGAL_ADDRESS to its registered address, and set GOVERNING_LAW to the
 * country whose law the terms follow. Empty values are left out of the pages.
 */
export const LEGAL_NAME = "";
export const LEGAL_ADDRESS = "";
export const GOVERNING_LAW = "";

/** " (Glam Site Studios Ltd, 1 High St, London)" once set, otherwise "". */
export function operatorSuffix(): string {
  const parts = [LEGAL_NAME, LEGAL_ADDRESS].filter(Boolean);
  return parts.length ? ` (${parts.join(", ")})` : "";
}
