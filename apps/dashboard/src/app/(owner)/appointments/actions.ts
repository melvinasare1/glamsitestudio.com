"use server";

import { revalidatePath } from "next/cache";
import {
  bookingRulesFromRow,
  formatWhen,
  isYmd,
  minutesOfDay,
  safeTimeZone,
  zonedTimeToInstant,
} from "@glamsite/shared/booking";
import { siteLink } from "@glamsite/shared/domain";
import {
  clientBookingEmail,
  clientCancelledEmail,
  referralRewardEmail,
  sendEmail,
  type BookingEmailDetails,
} from "@glamsite/shared/email";
import { formatAddress, formatMoney } from "@glamsite/shared/format";
import { appointmentFromRow } from "@glamsite/shared/mappers";
import { refundConnectPayment, getStripe, stripeErrorMessage } from "@glamsite/shared/stripe";
import { getWebUrl } from "@glamsite/shared/supabase/env";
import type { AppointmentStatus, Business } from "@glamsite/shared/types";
import { dbError, fail, ownerContext, type ActionResult, type ServerClient } from "@/lib/business";

/** Which status changes an owner can make from each status. */
const NEXT: Record<AppointmentStatus, AppointmentStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "no_show", "late", "cancelled"],
  completed: ["confirmed", "no_show"],
  no_show: ["confirmed", "completed"],
  late: ["completed", "no_show", "confirmed", "cancelled"],
  cancelled: [],
};

const done = (): ActionResult => {
  revalidatePath("/", "layout");
  return { ok: true };
};

/** Email the client about a change the owner made. Best effort: the change stands either way. */
async function notifyClient(
  supabase: ServerClient,
  business: Business,
  appointmentId: string,
  kind: "confirmed" | "cancelled"
) {
  const [{ data: row }, { data: settings }] = await Promise.all([
    supabase
      .from("appointments")
      .select("*, clients!appointments_client_id_business_id_fkey(name, email, phone), staff(name)")
      .eq("id", appointmentId)
      .eq("business_id", business.id)
      .maybeSingle(),
    supabase.from("booking_settings").select("*").eq("business_id", business.id).maybeSingle(),
  ]);
  if (!row) return;
  const appointment = appointmentFromRow(row);
  if (!appointment.client?.email) return;

  const rules = bookingRulesFromRow(settings);
  const webUrl = getWebUrl();
  const details: BookingEmailDetails = {
    businessName: business.name,
    businessPhone: business.phone,
    businessAddress: formatAddress(business.address),
    serviceName: appointment.serviceName,
    when: formatWhen(appointment.startsAt, business.timezone),
    staffName: appointment.staffName,
    priceText: appointment.priceCents == null ? null : formatMoney(appointment.priceCents, appointment.currency),
    clientName: appointment.client.name,
    clientEmail: appointment.client.email,
    clientPhone: appointment.client.phone,
    clientNotes: appointment.clientNotes,
    status: kind,
    manageUrl: siteLink(business, `/appointment/${row.manage_token as string}`, webUrl),
    cancellationNoticeHours: rules.cancellationNoticeHours,
  };
  const message =
    kind === "confirmed"
      ? clientBookingEmail(details)
      : clientCancelledEmail(details, true, siteLink(business, "/book", webUrl));
  await sendEmail({ to: appointment.client.email, ...message, fromName: business.name, replyTo: business.email });
}

/**
 * When a referred client's first completed appointment lands, reward whoever
 * referred them with a one-time discount code (rule 8: a discount a client
 * redeems at checkout, not a stored credit/wallet). Best effort — the status
 * change stands either way.
 */
async function processReferralReward(supabase: ServerClient, business: Business, appointmentId: string) {
  if (!business.referralRewardCents || business.referralRewardCents <= 0) return;

  const { data: appointment } = await supabase
    .from("appointments")
    .select("client_id")
    .eq("id", appointmentId)
    .eq("business_id", business.id)
    .maybeSingle();
  const referredClientId = appointment?.client_id as string | null;
  if (!referredClientId) return;

  const { data: referral } = await supabase
    .from("client_referrals")
    .select("*")
    .eq("business_id", business.id)
    .eq("referred_client_id", referredClientId)
    .eq("status", "pending")
    .maybeSingle();
  if (!referral) return;

  // Only reward on the referred client's *first* completed appointment.
  const { count } = await supabase
    .from("appointments")
    .select("id", { count: "exact", head: true })
    .eq("business_id", business.id)
    .eq("client_id", referredClientId)
    .eq("status", "completed");
  if ((count ?? 0) !== 1) return;

  const { data: referrer } = await supabase
    .from("clients")
    .select("name, email")
    .eq("id", referral.referrer_client_id as string)
    .eq("business_id", business.id)
    .maybeSingle();
  const { data: referred } = await supabase
    .from("clients")
    .select("name")
    .eq("id", referredClientId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!referrer?.email) return;

  const code = `REF-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const { data: discount, error: discountError } = await supabase
    .from("discount_codes")
    .insert({
      business_id: business.id,
      code,
      kind: "fixed",
      amount_off_cents: business.referralRewardCents,
      max_redemptions: 1,
    })
    .select("id")
    .single();
  if (discountError || !discount) {
    console.error("[referrals] reward code creation failed", discountError);
    return;
  }

  const { data: claimed } = await supabase
    .from("client_referrals")
    .update({ status: "rewarded", reward_discount_code_id: discount.id, rewarded_at: new Date().toISOString() })
    .eq("id", referral.id as string)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();
  if (!claimed) return; // someone else already claimed/raced this; the unused code is harmless

  const webUrl = getWebUrl();
  const message = referralRewardEmail(
    business.name,
    (referrer.name as string) || "there",
    (referred?.name as string) || "your friend",
    code,
    formatMoney(business.referralRewardCents, business.currency) + " off",
    siteLink(business, "/book", webUrl)
  );
  await sendEmail({ to: referrer.email as string, ...message, fromName: business.name, replyTo: business.email });
}

export async function setAppointmentStatus(id: string, status: AppointmentStatus): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const { supabase, business } = ctx;

  const { data: current, error: readError } = await supabase
    .from("appointments")
    .select("status, starts_at")
    .eq("id", id)
    .eq("business_id", business.id)
    .maybeSingle();
  if (readError) return dbError("read appointment", readError);
  if (!current) return fail("That appointment no longer exists.");

  const from = current.status as AppointmentStatus;
  if (from === status) return { ok: true };
  if (!NEXT[from]?.includes(status)) return fail("That change isn't possible for this appointment.");
  if ((status === "completed" || status === "no_show") && new Date(current.starts_at as string).getTime() > Date.now()) {
    return fail("You can mark this once the appointment has started.");
  }

  const update: Record<string, unknown> = { status };
  if (status === "cancelled") {
    update.cancelled_at = new Date().toISOString();
    update.cancelled_by = "business";
  }
  const { error } = await supabase
    .from("appointments")
    .update(update)
    .eq("id", id)
    .eq("business_id", business.id)
    .eq("status", from);
  if (error) {
    if (error.code === "23P01") return fail("Someone else is booked with this person at that time.");
    return dbError("update appointment status", error);
  }

  // Only tell the client about changes that affect them, and not about past appointments.
  const upcoming = new Date(current.starts_at as string).getTime() > Date.now();
  if (upcoming && from === "pending" && status === "confirmed") await notifyClient(supabase, business, id, "confirmed");
  if (upcoming && status === "cancelled") await notifyClient(supabase, business, id, "cancelled");
  if (status === "completed") await processReferralReward(supabase, business, id);

  return done();
}

/**
 * Owner checked this client in on arrival. Independent of status — it's just
 * a marker the sheet shows — so it doesn't go through the NEXT transition map.
 */
export async function checkInAppointment(id: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const { supabase, business } = ctx;

  const { error } = await supabase
    .from("appointments")
    .update({ checked_in_at: new Date().toISOString() })
    .eq("id", id)
    .eq("business_id", business.id)
    .eq("status", "confirmed")
    .is("checked_in_at", null);
  if (error) return dbError("check in appointment", error);
  return done();
}

/** Owner collected a deposit/payment in person (cash, card machine, phone) rather than online. */
export async function markDepositPaid(id: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const { supabase, business } = ctx;

  const { error } = await supabase
    .from("appointments")
    .update({ deposit_status: "paid" })
    .eq("id", id)
    .eq("business_id", business.id)
    .in("deposit_status", ["none", "pending"]);
  if (error) return dbError("update deposit status", error);
  return done();
}

/**
 * Refund a client's deposit/payment, full or partial, capped at what's left
 * unrefunded. Can be called more than once — each call tops up
 * appointments.refund_cents and logs its own row in
 * appointment_deposit_events, so two partial refunds are both kept on
 * record instead of the second overwriting the first. If the payment went
 * through Stripe Connect (online booking), this actually calls Stripe —
 * pulling the amount back from the salon's balance and giving back our
 * platform fee (refundConnectPayment) — so the owner doesn't also have to
 * do it by hand in the Stripe dashboard. If the deposit was collected in
 * person (cash, card machine) there's no payment intent to refund through
 * Stripe; this just records that the owner refunded it themselves.
 */
export async function refundDeposit(id: string, refundCents: number): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const { supabase, business } = ctx;
  if (!Number.isFinite(refundCents) || refundCents <= 0) return fail("Enter an amount greater than zero.");

  const { data: current, error: readError } = await supabase
    .from("appointments")
    .select("deposit_cents, deposit_status, refund_cents, stripe_payment_intent_id")
    .eq("id", id)
    .eq("business_id", business.id)
    .maybeSingle();
  if (readError) return dbError("read appointment", readError);
  if (!current) return fail("That appointment no longer exists.");
  if (current.deposit_status !== "paid") return fail("Only a paid deposit can be refunded.");

  const amount = Math.round(refundCents);
  const remaining = (current.deposit_cents as number) - (current.refund_cents as number);
  if (amount > remaining) return fail("That's more than what's left to refund.");

  const paymentIntentId = current.stripe_payment_intent_id as string | null;
  if (paymentIntentId) {
    try {
      await refundConnectPayment(getStripe(), paymentIntentId, amount);
    } catch (error) {
      return fail(stripeErrorMessage(error, "Couldn't refund through Stripe. Please try again."));
    }
  }

  const newTotal = (current.refund_cents as number) + amount;
  const { error } = await supabase
    .from("appointments")
    .update({
      deposit_status: newTotal >= (current.deposit_cents as number) ? "refunded" : "paid",
      refund_cents: newTotal,
      refunded_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("business_id", business.id)
    .eq("deposit_status", "paid");
  // The Stripe refund above already went through; a failure here just means
  // our own record of it is stale, which doesn't need undoing the refund.
  if (error) return dbError("record refund", error);

  const { error: eventError } = await supabase
    .from("appointment_deposit_events")
    .insert({ appointment_id: id, business_id: business.id, kind: "refunded", amount_cents: amount });
  if (eventError) console.error("[appointments] refund history insert failed", eventError.message);

  return done();
}

/**
 * Owner keeps whatever's left of a paid deposit instead of refunding it —
 * a no-show or a cancellation too late to qualify for a refund, per the
 * business's own cancellation policy (shown to clients on the booking
 * page). Doesn't touch Stripe: forfeiting just means not refunding, there's
 * nothing to call.
 */
export async function forfeitDeposit(id: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const { supabase, business } = ctx;

  const { data: current, error: readError } = await supabase
    .from("appointments")
    .select("deposit_cents, deposit_status, refund_cents")
    .eq("id", id)
    .eq("business_id", business.id)
    .maybeSingle();
  if (readError) return dbError("read appointment", readError);
  if (!current) return fail("That appointment no longer exists.");
  if (current.deposit_status !== "paid") return fail("Only a paid deposit can be forfeited.");
  const remaining = (current.deposit_cents as number) - (current.refund_cents as number);

  const { error } = await supabase
    .from("appointments")
    .update({ deposit_status: "forfeited" })
    .eq("id", id)
    .eq("business_id", business.id)
    .eq("deposit_status", "paid");
  if (error) return dbError("forfeit deposit", error);

  const { error: eventError } = await supabase
    .from("appointment_deposit_events")
    .insert({ appointment_id: id, business_id: business.id, kind: "forfeited", amount_cents: remaining });
  if (eventError) console.error("[appointments] forfeit history insert failed", eventError.message);

  return done();
}

export async function saveInternalNotes(id: string, notes: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const { error } = await ctx.supabase
    .from("appointments")
    .update({ internal_notes: notes.trim().slice(0, 2000) })
    .eq("id", id)
    .eq("business_id", ctx.business.id);
  return error ? dbError("save appointment notes", error) : done();
}

export type ManualAppointmentInput = {
  serviceId: string;
  staffId: string;
  /** "YYYY-MM-DD" and "HH:MM", local to the business. */
  date: string;
  time: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  notes: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * An appointment the owner adds by hand (phone or walk-in). It can be outside
 * working hours, but never on top of another appointment for the same person,
 * including the buffer after either one (the database's no-double-booking rule).
 */
export async function createManualAppointment(input: ManualAppointmentInput): Promise<ActionResult> {
  const ctx = await ownerContext();
  if (!ctx.ok) return ctx;
  const { supabase, business } = ctx;

  const name = input.clientName.trim().slice(0, 120);
  const email = input.clientEmail.trim().toLowerCase().slice(0, 254);
  const phone = input.clientPhone.trim().slice(0, 40);
  if (!name) return fail("Add the client's name.");
  if (email && !EMAIL_RE.test(email)) return fail("That email address doesn't look right.");
  if (!isYmd(input.date)) return fail("Choose a date.");
  const minutes = minutesOfDay(input.time);
  if (Number.isNaN(minutes)) return fail("Choose a time.");

  const [{ data: service }, { data: person }] = await Promise.all([
    supabase.from("services").select("*").eq("id", input.serviceId).eq("business_id", business.id).maybeSingle(),
    supabase.from("staff").select("id").eq("id", input.staffId).eq("business_id", business.id).maybeSingle(),
  ]);
  if (!service) return fail("Choose a service.");
  if (!person) return fail("Choose who the appointment is with.");

  const startsAt = zonedTimeToInstant(input.date, minutes, safeTimeZone(business.timezone));
  const endsAt = new Date(startsAt.getTime() + Number(service.duration_minutes) * 60_000);

  const { data: clientId, error: clientError } = await supabase.rpc("upsert_booking_client", {
    p_business_id: business.id,
    p_name: name,
    p_email: email,
    p_phone: phone,
  });
  if (clientError || !clientId) return dbError("save client", clientError);

  const { error } = await supabase.from("appointments").insert({
    business_id: business.id,
    client_id: clientId,
    service_id: service.id,
    staff_id: person.id,
    service_name: service.name,
    starts_at: startsAt.toISOString(),
    ends_at: endsAt.toISOString(),
    // Same rule as online booking: the service's gap afterwards stays free.
    buffer_minutes: Number(service.buffer_minutes) || 0,
    status: "confirmed",
    price_cents: service.price_cents,
    currency: business.currency,
    source: "manual",
    internal_notes: input.notes.trim().slice(0, 2000),
  });
  if (error) {
    if (error.code === "23P01") {
      return fail("That person already has an appointment at that time, or too close to it to leave the service's gap.");
    }
    return dbError("add appointment", error);
  }
  return done();
}
