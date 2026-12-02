import { getDashboardUrl } from "@glamsite/shared/supabase/env";

export const marketingNav = [
  { href: "/#templates", label: "Templates" },
  { href: "/#platform", label: "Features" },
  { href: "/#booking", label: "Booking" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQs" },
];

export const SUPPORT_EMAIL = "hello@glamsitestudio.com";

/** The three templates the home page features, by template id. Names are marketing names only. */
export const FEATURED_TEMPLATES = [
  {
    templateId: "atelier",
    name: "Colors & Curls",
    line: "Fashion-led, for every texture. One bold colour, your work up front.",
  },
  {
    templateId: "exhibit",
    name: "Gallery Hair",
    line: "Big type on gallery white, with a price list like an exhibition sheet.",
  },
  {
    templateId: "lido",
    name: "Lido",
    line: "Opens like a shopfront, with warm cream pages and a café-style menu.",
  },
] as const;

export function ownerSignupHref() {
  return `${getDashboardUrl()}/signup`;
}

export function ownerLoginHref() {
  return `${getDashboardUrl()}/login`;
}
