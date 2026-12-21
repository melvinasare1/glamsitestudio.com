"use server";

import { revalidatePath } from "next/cache";
import { demoSiteData } from "@glamsite/shared/demo";
import { isSectionKey, parseSectionValues } from "@glamsite/shared/site-content";
import { canUseTemplate } from "@glamsite/shared/template-purchases";
import { getTemplate, isDashboardTemplateId, isTemplateId } from "@glamsite/shared/templates";
import { getDashboardUrl } from "@glamsite/shared/supabase/env";
import { getStripe } from "@glamsite/shared/stripe";
import { recordTemplatePurchase } from "@glamsite/shared/template-purchases-sync";
import { TEMPLATE_CHECKOUT_KIND } from "@glamsite/shared/template-purchases";
import { dbError, fail, ownerContext, type ActionResult, type ServerClient } from "@/lib/business";
import { ownedTemplateIds } from "@/lib/template-purchases";

/** Save one section of the site content. Other sections are left exactly as stored. */
export async function saveSection(sectionKey: string, values: unknown): Promise<ActionResult> {
  if (!isSectionKey(sectionKey)) return fail("Unknown section.");
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;

  const content = { ...ctx.business.content, [sectionKey]: parseSectionValues(sectionKey, values) };
  const { error } = await ctx.supabase.from("businesses").update({ content }).eq("id", ctx.business.id);
  if (error) return dbError("save section", error);

  revalidatePath("/", "layout");
  return { ok: true };
}

/**
 * True only for a business nobody has touched yet: no content, no services,
 * no staff, no hours. Seeding a template's demo content/services/staff/hours
 * onto anything else would silently overwrite an owner's real work, so this
 * gate has to hold for every one of those, not just content.
 */
async function isUntouched(supabase: ServerClient, businessId: string, content: object): Promise<boolean> {
  if (Object.keys(content).length > 0) return false;
  const [services, staff, hours] = await Promise.all([
    supabase.from("services").select("id", { count: "exact", head: true }).eq("business_id", businessId),
    supabase.from("staff").select("id", { count: "exact", head: true }).eq("business_id", businessId),
    supabase.from("opening_hours").select("id", { count: "exact", head: true }).eq("business_id", businessId),
  ]);
  return !services.count && !staff.count && !hours.count;
}

/**
 * Populates a blank site from a template's demo: example services/categories,
 * staff and opening hours, so picking a template gives an owner a
 * fully-populated starting point to edit instead of a blank one. Content is
 * not copied: a site shows its template's demo content until the owner saves
 * their own (withTemplate), so it keeps matching whichever template is picked.
 * Only ever called once isUntouched() has confirmed there's nothing to lose.
 */
async function seedFromTemplate(supabase: ServerClient, businessId: string, templateId: string): Promise<void> {
  const demo = demoSiteData(templateId);

  const categoryIdByDemoId = new Map<string, string>();
  for (const category of demo.categories) {
    const { data, error } = await supabase
      .from("service_categories")
      .insert({ business_id: businessId, name: category.name, position: category.position })
      .select("id")
      .single();
    if (error || !data) {
      console.error("[dashboard] seed category failed", businessId, category.name, error);
      continue;
    }
    categoryIdByDemoId.set(category.id, data.id as string);
  }

  if (demo.services.length) {
    const rows = demo.services.map((service) => ({
      business_id: businessId,
      category_id: service.categoryId ? (categoryIdByDemoId.get(service.categoryId) ?? null) : null,
      name: service.name,
      duration_minutes: service.durationMinutes,
      price_cents: service.priceCents,
      price_is_from: service.priceIsFrom,
      position: service.position,
    }));
    const { error } = await supabase.from("services").insert(rows);
    if (error) console.error("[dashboard] seed services failed", businessId, error);
  }

  if (demo.staff.length) {
    const rows = demo.staff.map((person) => ({
      business_id: businessId,
      name: person.name,
      role: person.role,
      bio: person.bio,
      position: person.position,
    }));
    const { error } = await supabase.from("staff").insert(rows);
    if (error) console.error("[dashboard] seed staff failed", businessId, error);
  }

  if (demo.hours.length) {
    const rows = demo.hours.map((hour) => ({
      business_id: businessId,
      weekday: hour.weekday,
      opens_at: hour.opensAt,
      closes_at: hour.closesAt,
    }));
    const { error } = await supabase.from("opening_hours").insert(rows);
    if (error) console.error("[dashboard] seed hours failed", businessId, error);
  }
}

/**
 * Switching template never touches existing content -- but a business
 * nobody has entered anything into yet (isUntouched) gets seeded from that
 * template's demo first, so the owner lands on a fully-populated site
 * instead of a blank one with just a new layout.
 */
export type SaveTemplateResult = { ok: true; seeded: boolean } | { ok: false; error: string };

export async function saveTemplate(templateId: string): Promise<SaveTemplateResult> {
  if (!isTemplateId(templateId)) return { ok: false, error: "Unknown template." };
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  // Only the dashboard's templates are on offer; a site already on an older
  // one keeps it but can't switch to another retired one.
  if (!isDashboardTemplateId(templateId) && templateId !== ctx.business.templateId) {
    return { ok: false, error: "That template isn't available." };
  }
  const owned = await ownedTemplateIds(ctx.supabase, ctx.business.id);
  const priceCents = getTemplate(templateId).priceCents;
  if (!canUseTemplate({ templateId, priceCents, currentTemplateId: ctx.business.templateId, ownedTemplateIds: owned })) {
    return { ok: false, error: `${getTemplate(templateId).name} is a premium template. Buy it first to use it.` };
  }
  return switchTemplate(ctx, templateId);
}

/**
 * Puts the site on a template the caller has checked it may use. Not
 * exported: everything exported from this file is callable from the browser.
 */
async function switchTemplate(
  ctx: { supabase: ServerClient; business: { id: string; content: object } },
  templateId: string,
): Promise<SaveTemplateResult> {
  const { error } = await ctx.supabase
    .from("businesses")
    .update({ template_id: templateId })
    .eq("id", ctx.business.id);
  if (error) {
    dbError("save template", error);
    return { ok: false, error: "Something went wrong saving that. Please try again." };
  }

  const seeded = await isUntouched(ctx.supabase, ctx.business.id, ctx.business.content);
  if (seeded) await seedFromTemplate(ctx.supabase, ctx.business.id, templateId);

  revalidatePath("/", "layout");
  return { ok: true, seeded };
}

export type TemplateCheckoutResult = { ok: true; url: string } | { ok: false; error: string };

/** "Buy template": a one-off Stripe Checkout on our own account for a premium template. */
export async function startTemplateCheckout(templateId: string): Promise<TemplateCheckoutResult> {
  if (!isTemplateId(templateId) || !isDashboardTemplateId(templateId)) return { ok: false, error: "Unknown template." };
  const template = getTemplate(templateId);
  if (template.priceCents <= 0) return { ok: false, error: "That template is free." };
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const owned = await ownedTemplateIds(ctx.supabase, ctx.business.id);
  if (owned.includes(templateId)) return { ok: false, error: "You already own this template." };

  const { data: billingRow } = await ctx.supabase
    .from("business_billing")
    .select("stripe_customer_id")
    .eq("business_id", ctx.business.id)
    .maybeSingle();
  const customerId = (billingRow?.stripe_customer_id as string | null) ?? null;

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      ...(customerId ? { customer: customerId } : ctx.business.email ? { customer_email: ctx.business.email } : {}),
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: `${template.name} template` },
            unit_amount: template.priceCents,
          },
          quantity: 1,
        },
      ],
      success_url: `${getDashboardUrl()}/templates/${templateId}?purchase=done&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${getDashboardUrl()}/templates/${templateId}?purchase=cancelled`,
      metadata: { kind: TEMPLATE_CHECKOUT_KIND, templateBusinessId: ctx.business.id, templateId },
    });
    if (!session.url) return { ok: false, error: "Couldn't start checkout. Try again." };
    return { ok: true, url: session.url };
  } catch (error) {
    console.error("[dashboard] template checkout failed", error);
    return { ok: false, error: "Couldn't start checkout. Try again." };
  }
}

/**
 * Called by the template page right after a purchase redirect: records the
 * purchase from Stripe (in case the webhook hasn't run yet) and switches the
 * site to the template. Idempotent.
 */
export async function completeTemplatePurchase(sessionId: string): Promise<SaveTemplateResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.metadata?.templateBusinessId !== ctx.business.id) return { ok: false, error: "That purchase isn't for this site." };
    const recorded = await recordTemplatePurchase(session);
    if (!recorded) return { ok: false, error: "We haven't received the payment yet. Refresh in a minute." };
    if (ctx.business.templateId === recorded.templateId) return { ok: true, seeded: false };
    return switchTemplate(ctx, recorded.templateId);
  } catch (error) {
    console.error("[dashboard] complete template purchase failed", error);
    return { ok: false, error: "Couldn't confirm the purchase. Refresh in a minute." };
  }
}
