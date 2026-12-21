"use server";

import { revalidatePath } from "next/cache";
import { slugProblem, slugify } from "@glamsite/shared/domain";
import { CURRENCIES } from "@glamsite/shared/format";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { dbError, fail, ownerContext, type ActionResult } from "@/lib/business";
import { COUNTRIES, TIMEZONES } from "./options";

export type DetailsInput = {
  name: string;
  email: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  postcode: string;
  country: string;
  timezone: string;
  currency: string;
  /** General estimated tax rate for the Finance page, as a percent (0-100). Empty string means "not set". */
  taxRatePercent: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (value: string, max: number) => value.trim().slice(0, max);

export async function saveDetails(input: DetailsInput): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const name = clip(input.name, 120);
  if (!name) return fail("Add your business name.");
  const email = clip(input.email, 254).toLowerCase();
  if (email && !EMAIL.test(email)) return fail("That email address doesn't look right.");
  if (!COUNTRIES.some((item) => item.code === input.country)) return fail("Choose a country.");
  if (!TIMEZONES.some((item) => item.value === input.timezone)) return fail("Choose a time zone.");
  // The picker only offers CURRENCIES, but a business can have one set directly
  // in the database (see packages/shared/src/format.ts) — keeping that one
  // unchanged must not fail just because it's not in the picker's list.
  if (!CURRENCIES.some((item) => item.code === input.currency) && input.currency !== ctx.business.currency) {
    return fail("Choose a currency.");
  }

  let taxRatePercent: number | null = null;
  if (input.taxRatePercent.trim()) {
    const parsed = Number(input.taxRatePercent);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) return fail("Tax rate must be between 0 and 100.");
    taxRatePercent = Math.round(parsed * 100) / 100;
  }

  const { error } = await ctx.supabase
    .from("businesses")
    .update({
      name,
      email,
      phone: clip(input.phone, 40),
      address_line1: clip(input.line1, 120),
      address_line2: clip(input.line2, 120),
      city: clip(input.city, 80),
      postcode: clip(input.postcode, 20).toUpperCase(),
      country: input.country,
      timezone: input.timezone,
      currency: input.currency,
      tax_rate_percent: taxRatePercent,
    })
    .eq("id", ctx.business.id);
  if (error) return dbError("save details", error);

  // Saving this form, currency picker included, is what ticks off "Check
  // your currency" on the Overview. Separate update so the details still
  // save if the column isn't there yet (20261221100000_currency_confirmed).
  const confirm = await ctx.supabase
    .from("businesses")
    .update({ currency_confirmed_at: new Date().toISOString() })
    .eq("id", ctx.business.id)
    .is("currency_confirmed_at", null);
  if (confirm.error) console.error("[details] currency confirmation not saved", confirm.error.message);

  revalidatePath("/", "layout");
  return { ok: true };
}

/**
 * Changes the site's {slug}.glamsitestudio.com address. Slugs go through
 * server code with the admin client (owners have no column grant on slug, see
 * the baseline migration), after ownerContext() has scoped it to this owner's
 * business (rule 7). The unique index on slug is the real guard against two
 * sites taking the same address at once.
 */
export async function saveSlug(rawSlug: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const slug = slugify(rawSlug);
  if (slug === ctx.business.slug) return { ok: true };
  const problem = slugProblem(slug);
  if (problem) return fail(problem);

  const { error } = await createAdminClient().from("businesses").update({ slug }).eq("id", ctx.business.id);
  if (error) {
    if (error.code === "23505") return fail("That address is taken. Try another.");
    return dbError("save slug", error);
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
