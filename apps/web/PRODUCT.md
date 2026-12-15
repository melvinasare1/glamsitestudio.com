# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences per site:

- **Salon owners** (independent hair salons, 1–10 stylists: colour and balayage
  specialists, extensions, natural, Afro and curly hair studios). They pick a
  template, fill in content through a forms-only dashboard, and judge the
  template by whether it makes their business look established. Today most rely
  on Instagram, word of mouth and third-party booking platforms.
- **Their clients**, who mostly arrive on a phone from an Instagram bio link.
  Their job: see the work, understand services and prices, trust the salon,
  and book.

## Product Purpose

Glam Site Studios sells hosted websites to hair and beauty businesses. Every
template reads one shared content schema (`packages/shared/src/site-content.ts`),
so the same owner content renders in any template. Success for a template:
a salon owner is impressed enough to choose it, and their clients book.

## Positioning

Ready-made, agency-quality sites for small hair and beauty businesses, edited
through forms rather than a builder, with booking built in (the platform's own
booking, or a link to Fresha, Booksy, Acuity and others).

## Capabilities and Constraints

- One Next.js app serves every site, routed by host. No per-customer code.
- Templates may not add their own content fields; shared schema fields only.
- Services, categories, staff, opening hours come from real tables.
- Every Book button resolves through `bookingHref` (platform booking, external
  link, or the contact section when booking is off).
- Owner images are arbitrary uploads: templates must crop any aspect ratio well.
- Forms, not layout: owners cannot rearrange sections.

## Evidence on Hand

Demo sites are fictional. A real business's site shows its template's demo
until the owner changes it (`withTemplate`), so demo reviews, ratings and
credentials can show there too: they are always labelled as samples, and the
dashboard editor never copies them into the owner's own content. Never present
invented reviews or awards as real.

## Product Principles

1. Booking is the primary action on every site.
2. Mobile first: most clients arrive from Instagram on a phone.
3. Owner content varies wildly; a template must stay beautiful with missing,
   long or awkward content.
4. Hair and beauty only.

## Accessibility & Inclusion

Templates must serve every hair texture and skin tone in imagery and copy.
WCAG AA contrast, keyboard-operable tabs and accordions, semantic HTML.
