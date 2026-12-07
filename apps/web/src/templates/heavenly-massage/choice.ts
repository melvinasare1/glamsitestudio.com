"use client";

import { useSyncExternalStore } from "react";

/**
 * The treatment the visitor picked in the hero, shared with the treatment
 * menu so the same row is marked there. One value per page, kept in memory.
 */
let chosen: string | null = null;
const listeners = new Set<() => void>();

export function choose(id: string) {
  chosen = id;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useChoice(initial: string | null) {
  return useSyncExternalStore(
    subscribe,
    () => chosen ?? initial,
    () => initial,
  );
}

/** Our own booking page understands ?service=; partner links and "#contact" are left alone. */
export function bookWith(bookHref: string, serviceId: string | null) {
  if (!serviceId || !bookHref.includes("/book")) return bookHref;
  return `${bookHref}${bookHref.includes("?") ? "&" : "?"}service=${encodeURIComponent(serviceId)}`;
}
