"use client";

import { useState } from "react";
import { primaryButton } from "./brand";

const input =
  "w-full rounded-[0.35rem] border border-espresso/15 bg-white px-4 py-3 text-base text-espresso outline-none placeholder:text-smoke/70 focus:border-lacquer focus:ring-1 focus:ring-lacquer";

/**
 * Marketing-site contact form → /api/leads. Covers both questions and
 * done-for-you requests: just enough to know who to reply to, and we reply
 * within 5 minutes (by email or phone) instead of making them pick a call slot.
 */
export function LeadForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (!String(form.email ?? "").trim() && !String(form.phone ?? "").trim()) {
      setError("Add an email or a phone number so we can reply.");
      return;
    }
    setState("sending");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source: "landing-contact" }),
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
    return (
      <p role="status" className="rounded-[0.35rem] bg-white p-6 text-lg leading-relaxed text-espresso">
        Thanks, we&apos;ve got your message. We&apos;ll reply within 5 minutes.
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
        Your question, or what you&apos;d like us to build
        <textarea
          name="message"
          rows={4}
          maxLength={2000}
          placeholder="Ask us anything, or share your Instagram, the services you offer, a website you like…"
          className={`${input} resize-y`}
        />
      </label>

      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {error ? (
        <p role="alert" className="text-sm font-medium text-lacquer">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={state === "sending"}
          className={`${primaryButton} px-8 py-4 text-base disabled:opacity-60`}
        >
          {state === "sending" ? "Sending…" : "Send message"}
        </button>
        <p className="text-sm text-smoke">We reply within 5 minutes.</p>
      </div>
    </form>
  );
}
