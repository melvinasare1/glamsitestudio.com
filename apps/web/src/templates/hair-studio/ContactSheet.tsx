"use client";

import { XIcon } from "lucide-react";
import { ContactForm } from "../ContactForm";

export type ContactDetails = {
  heading: string;
  intro: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  address: string;
  hours: { label: string; text: string }[];
  socials: { label: string; href: string }[];
  showForm: boolean;
};

/**
 * The page is one screen, so contact details open in a side sheet instead
 * of sitting in a section further down.
 */
export function ContactSheet({
  details,
  slug,
  demo,
  onClose,
}: {
  details: ContactDetails;
  slug: string;
  demo: boolean;
  onClose: () => void;
}) {
  return (
    <div role="dialog" aria-modal="true" aria-label={details.heading} className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-[var(--hs-ground)] p-6 text-[var(--hs-ink)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-[family-name:var(--hs-serif)] text-[2rem] leading-none">{details.heading}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-[var(--hs-muted)] hover:text-[var(--hs-ink)]">
            <XIcon className="size-5" aria-hidden />
          </button>
        </div>
        {details.intro ? <p className="mt-3 text-sm text-[var(--hs-muted)]">{details.intro}</p> : null}

        <dl className="mt-6 space-y-4 text-sm">
          {details.phone ? (
            <div>
              <dt className="text-xs uppercase tracking-[0.18em] text-[var(--hs-muted)]">Phone</dt>
              <dd className="mt-1">{details.phoneHref ? <a href={details.phoneHref}>{details.phone}</a> : details.phone}</dd>
            </div>
          ) : null}
          {details.email ? (
            <div>
              <dt className="text-xs uppercase tracking-[0.18em] text-[var(--hs-muted)]">Email</dt>
              <dd className="mt-1">
                <a href={`mailto:${details.email}`}>{details.email}</a>
              </dd>
            </div>
          ) : null}
          {details.address ? (
            <div>
              <dt className="text-xs uppercase tracking-[0.18em] text-[var(--hs-muted)]">Visit</dt>
              <dd className="mt-1">{details.address}</dd>
            </div>
          ) : null}
          {details.hours.length ? (
            <div>
              <dt className="text-xs uppercase tracking-[0.18em] text-[var(--hs-muted)]">Opening hours</dt>
              <dd className="mt-1">
                <ul className="space-y-0.5">
                  {details.hours.map((row) => (
                    <li key={row.label} className="flex justify-between gap-4">
                      <span>{row.label}</span>
                      <span className="text-[var(--hs-muted)]">{row.text}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
          {details.socials.length ? (
            <div className="flex gap-4 pt-1">
              {details.socials.map((social) => (
                <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {social.label}
                </a>
              ))}
            </div>
          ) : null}
        </dl>

        {details.showForm ? (
          <div className="mt-8 border-t border-[var(--hs-line)] pt-6">
            <h3 className="mb-4 text-sm font-medium">Send us a message</h3>
            <ContactForm slug={slug} demo={demo} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
