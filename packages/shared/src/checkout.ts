/**
 * Product checkout rules shared by the checkout form and the API: what counts
 * as valid contact and delivery details, how a basket is cleaned up, and how
 * an order is priced. No database or Stripe here, so the browser can use it.
 */
import type { DeliveryAddress } from "./types";

export const MAX_ITEM_QUANTITY = 20;
const MAX_LINES = 50;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

// ---------------------------------------------------------------------------
// Contact and delivery details
// ---------------------------------------------------------------------------

export type CheckoutDetails = { name: string; email: string; phone: string } & DeliveryAddress;
export type CheckoutField = keyof CheckoutDetails;
export type CheckoutErrors = Partial<Record<CheckoutField, string>>;

/** The order the fields appear in, so the first problem can be focused. */
export const CHECKOUT_FIELDS: CheckoutField[] = ["name", "email", "phone", "country", "line1", "line2", "city", "region", "postcode"];

const MAX_LENGTH: Record<CheckoutField, number> = {
  name: 120,
  email: 254,
  phone: 40,
  country: 2,
  line1: 200,
  line2: 200,
  city: 100,
  region: 100,
  postcode: 20,
};

/** ISO 3166-1 alpha-2, without the five territories nobody can post to (AQ, BV, GS, HM, TF). */
const COUNTRY_CODES = (
  "AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ " +
  "DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ " +
  "OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ " +
  "UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW"
).split(" ");
const COUNTRIES = new Set(COUNTRY_CODES);

/** "GB" → "United Kingdom". */
export function countryName(code: string): string {
  if (!COUNTRIES.has(code)) return code;
  return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
}

/** Every country by its English name. Build it on the server and pass it down: browsers name a few differently. */
export function countryOptions(): { code: string; name: string }[] {
  return COUNTRY_CODES.map((code) => ({ code, name: countryName(code) })).sort((a, b) => a.name.localeCompare(b.name, "en"));
}

/** Places where most addresses have no postal code. */
const NO_POSTCODE = new Set(
  ("AE AG AO AW BF BI BJ BO BS BW BZ CD CF CG CI CK CM DJ DM ER FJ GA GD GH GM GQ GY HK IE JM KI KM KN KP LC LY ML MO MR MW NR NU QA RW SB SC SL SR SS ST SY " +
    "TD TG TK TL TO TV UG VU YE ZW").split(" ")
);

const POSTCODE_FORMAT: Record<string, { pattern: RegExp; example: string }> = {
  US: { pattern: /^\d{5}(-?\d{4})?$/, example: "11233" },
  CA: { pattern: /^[A-Z]\d[A-Z][ -]?\d[A-Z]\d$/i, example: "M5V 2T6" },
  GB: { pattern: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i, example: "N15 4AB" },
};

const REGION_LABEL: Record<string, string> = { US: "State", CA: "Province or territory", AU: "State or territory" };

/** What this country calls its region and postal code, and whether an address needs them. */
export function addressRules(country: string): { regionLabel: string; regionRequired: boolean; postcodeLabel: string; postcodeRequired: boolean } {
  return {
    regionLabel: REGION_LABEL[country] ?? (country === "GB" || country === "IE" ? "County" : "State or region"),
    regionRequired: country in REGION_LABEL,
    postcodeLabel: country === "US" ? "ZIP code" : country === "GB" || country === "AU" ? "Postcode" : "Postal code",
    postcodeRequired: !NO_POSTCODE.has(country),
  };
}

const lowerFirst = (label: string) => (label.startsWith("ZIP") ? label : label.charAt(0).toLowerCase() + label.slice(1));

/** Cleans and checks the details form. The API runs the same check, so a browser can't skip it. */
export function checkDetails(raw: unknown): { details: CheckoutDetails; errors: CheckoutErrors } {
  const input = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const details = Object.fromEntries(
    CHECKOUT_FIELDS.map((field) => {
      const value = input[field];
      return [field, typeof value === "string" ? value.replace(/\s+/g, " ").trim() : ""];
    })
  ) as CheckoutDetails;
  details.email = details.email.toLowerCase();
  details.country = details.country.toUpperCase();

  const errors: CheckoutErrors = {};
  const rules = addressRules(details.country);
  if (!details.name) errors.name = "Enter your full name.";
  if (!details.email) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(details.email)) errors.email = "Enter an email address like name@example.com.";
  if (details.phone && !/^[\d\s()+.-]*$/.test(details.phone)) errors.phone = "Use only numbers, spaces and + ( ) - in the phone number.";
  else if (details.phone && details.phone.replace(/\D/g, "").length < 7) errors.phone = "Enter a full phone number, or leave it empty.";
  if (!COUNTRIES.has(details.country)) errors.country = "Choose a country.";
  if (!details.line1) errors.line1 = "Enter your street address.";
  if (!details.city) errors.city = "Enter your town or city.";
  if (rules.regionRequired && !details.region) errors.region = `Enter your ${lowerFirst(rules.regionLabel)}.`;
  const format = POSTCODE_FORMAT[details.country];
  if (!details.postcode) {
    if (rules.postcodeRequired) errors.postcode = `Enter your ${lowerFirst(rules.postcodeLabel)}.`;
  } else if (format && !format.pattern.test(details.postcode)) {
    errors.postcode = `Enter a full ${lowerFirst(rules.postcodeLabel)}, like ${format.example}.`;
  }
  for (const field of CHECKOUT_FIELDS) {
    if (!errors[field] && details[field].length > MAX_LENGTH[field]) errors[field] = `Keep this under ${MAX_LENGTH[field]} characters.`;
  }
  return { details, errors };
}

/** The address as the lines to show, skipping empty ones. */
export function addressLines(address: DeliveryAddress, country = address.country): string[] {
  const town = [address.city, address.region, address.postcode].filter(Boolean).join(", ");
  return [address.line1, address.line2, town, country].filter(Boolean);
}

// ---------------------------------------------------------------------------
// Basket and pricing
// ---------------------------------------------------------------------------

export type CheckoutItem = { productId: string; quantity: number };

/** Ids and quantities only, whatever else the browser sent. Repeats of a product are added together. */
export function cleanItems(raw: unknown): CheckoutItem[] {
  if (!Array.isArray(raw)) return [];
  const quantities = new Map<string, number>();
  for (const entry of raw) {
    const { productId, quantity } = (entry ?? {}) as { productId?: unknown; quantity?: unknown };
    if (!isUuid(productId)) continue;
    const count = Math.round(Number(quantity));
    const id = productId.toLowerCase();
    if (!quantities.has(id) && quantities.size >= MAX_LINES) break;
    quantities.set(id, Math.min(MAX_ITEM_QUANTITY, (quantities.get(id) ?? 0) + (Number.isFinite(count) ? Math.max(1, count) : 1)));
  }
  return [...quantities].map(([productId, quantity]) => ({ productId, quantity }));
}

export type QuoteLine = { productId: string; name: string; imageUrl: string; priceCents: number; deliveryFeeCents: number; quantity: number; lineCents: number };
export type Quote = {
  lines: QuoteLine[];
  /** Products in the basket that can't be bought any more. */
  unavailableIds: string[];
  subtotalCents: number;
  /** Each product's own delivery fee, counted once however many are bought. */
  deliveryCents: number;
  /** What Stripe charges: subtotal plus delivery. */
  totalCents: number;
  currency: string;
};

/** Prices a basket from the shop's own products; names and prices never come from the browser. */
export function buildQuote(
  items: CheckoutItem[],
  products: { id: string; name: string; imageUrl: string; priceCents: number; deliveryFeeCents: number }[],
  currency: string
): Quote {
  const byId = new Map(products.map((product) => [product.id, product]));
  const lines: QuoteLine[] = [];
  const unavailableIds: string[] = [];
  for (const { productId, quantity } of items) {
    const product = byId.get(productId);
    if (!product) {
      unavailableIds.push(productId);
      continue;
    }
    const { name, imageUrl, priceCents, deliveryFeeCents } = product;
    lines.push({ productId, name, imageUrl, priceCents, deliveryFeeCents, quantity, lineCents: priceCents * quantity });
  }
  const subtotalCents = lines.reduce((sum, line) => sum + line.lineCents, 0);
  const deliveryCents = lines.reduce((sum, line) => sum + line.deliveryFeeCents, 0);
  return { lines, unavailableIds, subtotalCents, deliveryCents, totalCents: subtotalCents + deliveryCents, currency };
}

/** Whether a saved order's items are exactly this quote: same products, names, prices and quantities. */
export function sameLines(
  saved: { productId: string | null; nameSnapshot: string; priceCentsSnapshot: number; quantity: number }[],
  lines: QuoteLine[]
): boolean {
  const key = (id: string | null, name: string, price: number, quantity: number) => JSON.stringify([id, name, price, quantity]);
  const a = saved.map((item) => key(item.productId, item.nameSnapshot, item.priceCentsSnapshot, item.quantity)).sort();
  const b = lines.map((line) => key(line.productId, line.name, line.priceCents, line.quantity)).sort();
  return a.length === b.length && a.every((value, index) => value === b[index]);
}
