"use client";

import { useMemo, useState } from "react";
import { callSlotOptions } from "@glamsite/shared/call-slots";
import { primaryButton } from "./brand";

const input =
  "w-full rounded-[0.35rem] border border-espresso/15 bg-white px-4 py-3 text-base text-espresso outline-none placeholder:text-smoke/70 focus:border-lacquer focus:ring-1 focus:ring-lacquer";

/**
 * Done-for-you enquiries → /api/leads. No intake form: just enough to know
 * who to call, plus a time that suits them for the launch call. We call at
 * the chosen time instead of going back and forth to schedule one.
 */
export function LeadForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [callAt, setCallAt] = useState("");
  const slots = useMemo(() => callSlotOptions(), []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!callAt) {
      setError("Pick a time for us to call.");
      return;
    }
    const form = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (!String(form.email ?? "").trim() && !String(form.phone ?? "").trim()) {
      setError("Add an email or a phone number so we can reach you.");
      return;
    }
    setState("sending");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, callAt, source: "landing-done-for-you" }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Couldn't send. Please try again.");
      }
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send. Please try again.");
      setState("idle");
    }
  }

  if (state === "sent") {
    const chosen = slots.find((slot) => slot.startsAt === callAt);
    return (
      <p role="status" className="rounded-[0.35rem] bg-white p-6 text-lg leading-relaxed text-espresso">
        Booked. We&apos;ll call {chosen ? `${chosen.dayLabel} at ${chosen.timeLabel}` : "you then"} to get your site
        started.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          Your name
          <input name="name" required maxLength={120} autoComplete="name" className={input} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Business name
          <input name="businessName" required maxLength={120} autoComplete="organization" className={input} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Email
          <input name="email" type="email" maxLength={254} autoComplete="email" className={input} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Phone or WhatsApp
          <input name="phone" type="tel" maxLength={40} autoComplete="tel" className={input} />
        </label>
      </div>

      <label className="grid gap-1.5 text-sm font-medium">
        Anything else we should know?
        <textarea
          name="message"
          rows={3}
          maxLength={2000}
          placeholder="Your Instagram, the services you offer, a website you like…"
          className={`${input} resize-y`}
        />
      </label>

      <fieldset className="grid gap-1.5 text-sm">
        <legend className="mb-1.5 font-medium">When should we call? (UK time)</legend>
        <div className="grid max-h-56 gap-1.5 overflow-y-auto rounded-[0.35rem] border border-espresso/15 bg-white p-2 sm:grid-cols-2">
          {slots.map((slot) => (
            <label
              key={slot.startsAt}
              className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[0.3rem] px-3 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lacquer ${
                callAt === slot.startsAt ? "bg-espresso text-ivory" : "hover:bg-clay"
              }`}
            >
              <input
                type="radio"
                name="callSlot"
                value={slot.startsAt}
                checked={callAt === slot.startsAt}
                onChange={() => setCallAt(slot.startsAt)}
                className="sr-only"
              />
              {slot.dayLabel}, {slot.timeLabel}
            </label>
          ))}
        </div>
      </fieldset>

      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {error ? (
        <p role="alert" className="text-sm font-medium text-lacquer">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={state === "sending"}
        className={`${primaryButton} justify-self-start px-8 py-4 text-base disabled:opacity-60`}
      >
        {state === "sending" ? "Booking…" : "Book the call"}
      </button>
    </form>
  );
}
