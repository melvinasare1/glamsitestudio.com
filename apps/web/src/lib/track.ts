"use client";

import type { PostHog } from "posthog-js";

let started = false;
let client: PostHog | null = null;
/** Events fired before PostHog finished loading, sent once it has. */
const queued: [string, Record<string, unknown> | undefined][] = [];

/**
 * Starts PostHog once per page load and tags every event from here on with
 * which salon it's for, so the dashboard's Analytics page can filter events
 * down to one business (the same scoping every Supabase query already does).
 * No-ops if the env var isn't set, so local dev without a PostHog key still
 * works, it just doesn't send anything.
 *
 * posthog-js is the largest script on a salon's site, so it is downloaded
 * after the page has loaded instead of with the page's own code.
 */
export function initAnalytics(businessId: string): void {
  if (typeof window === "undefined") return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;

  if (client) {
    client.register({ business_id: businessId });
    return;
  }
  if (started) return;
  started = true;

  const load = () =>
    import("posthog-js").then(({ default: posthog }) => {
      posthog.init(key, {
        api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.posthog.com",
        capture_pageview: true,
        capture_pageleave: true,
        // Owners' clients are anonymous visitors, not PostHog "identified"
        // people — we only ever need aggregate counts, never a visitor profile.
        person_profiles: "identified_only",
      });
      posthog.register({ business_id: businessId });
      client = posthog;
      for (const [event, properties] of queued.splice(0)) posthog.capture(event, properties);
    });

  if (document.readyState === "complete") window.setTimeout(load, 0);
  else window.addEventListener("load", () => void load(), { once: true });
}

/** Fires a custom event, tagged with whatever initAnalytics registered. No-ops if PostHog never started. */
export function track(event: string, properties?: Record<string, unknown>): void {
  if (typeof window === "undefined" || !started) return;
  if (client) client.capture(event, properties);
  else queued.push([event, properties]);
}
