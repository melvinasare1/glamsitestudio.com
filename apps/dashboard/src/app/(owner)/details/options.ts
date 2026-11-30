export const COUNTRIES = [
  { code: "GB", label: "United Kingdom" },
  { code: "IE", label: "Ireland" },
  { code: "US", label: "United States" },
  { code: "GH", label: "Ghana" },
  { code: "NG", label: "Nigeria" },
  { code: "FR", label: "France" },
  { code: "DE", label: "Germany" },
  { code: "NL", label: "Netherlands" },
] as const;

/** The currency a country's own businesses almost always price in. Omitted for
 * countries (Ghana, Nigeria) whose real currency isn't one a business can
 * pick from the Currency select — any choice there is already as good as
 * any other, since there's no way for the owner to fix it themselves. */
const EXPECTED_CURRENCY_BY_COUNTRY: Partial<Record<(typeof COUNTRIES)[number]["code"], string>> = {
  GB: "GBP",
  IE: "EUR",
  US: "USD",
  FR: "EUR",
  DE: "EUR",
  NL: "EUR",
};

/** Flags the common trap: every new business defaults to GBP regardless of
 * country, so an owner who never visits Business details keeps it by accident. */
export function currencyLooksUnset(country: string, currency: string): boolean {
  const expected = EXPECTED_CURRENCY_BY_COUNTRY[country as (typeof COUNTRIES)[number]["code"]];
  return expected !== undefined && expected !== currency;
}

export const TIMEZONES = [
  { value: "Europe/London", label: "London (UK)" },
  { value: "Europe/Dublin", label: "Dublin" },
  { value: "Europe/Paris", label: "Paris, Berlin, Amsterdam" },
  { value: "Africa/Accra", label: "Accra" },
  { value: "Africa/Lagos", label: "Lagos" },
  { value: "America/New_York", label: "New York (Eastern)" },
  { value: "America/Chicago", label: "Chicago (Central)" },
  { value: "America/Denver", label: "Denver (Mountain)" },
  { value: "America/Los_Angeles", label: "Los Angeles (Pacific)" },
] as const;
