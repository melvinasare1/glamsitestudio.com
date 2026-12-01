---
version: 1
slug: "src-templates-atelier-ateliersite-tsx"
primary_target: "src/templates/atelier/AtelierSite.tsx"
related_targets: []
---

# Atelier template (flagship one-page hair salon)

Scope: the `atelier` site template, rendered at /demo/atelier and on any salon's site that picks it. Mode: Persuade.
Audience: salon clients arriving on a phone from Instagram; salon owners judging templates. Action: Book (via bookingHref). Proof: the salon's own work photos, menu with real prices, team, reviews (demo ones labelled as samples).
Constraints: shared content schema only; any owner photo aspect; brand colours and font choice honoured.

## Direction contract

THESIS: A salon site built like the colour bar's own shade system: each part of the menu is a shade with its own colour field, and the page commits to one saturated brand colour instead of the category's beige, hero-card-and-three-tiles template.

OWN-WORLD: Carmine (#9a1628, sampled from the hero backdrop) owns whole regions: hero field, menu field, close. Ink #1a0f10 and neutral paper #f6f4f3 carry the rest, rose clay #ead9d3 as the quiet secondary field. Bodoni Moda (opsz) headlines, Archivo with its width axis: condensed caps for labels, prices and the shade index, regular width for body. Square corners, hairline rules, swatch chips as state markers.

STORY: See the work and the salon's colour in one look; understand services and real prices in the shade-tabbed menu; meet the people; read clients; book from any screen.

FIRST VIEWPORT: Full-height carmine field. Portrait photo occupies the right 46% (desktop) and fades into the field so model and ground are one red; the headline in Bodoni at ~6rem crosses from field onto photo. Under it the subline, a solid paper "Book an appointment" button and "See prices" text link. Bottom rule: positioning line, street, today's hours (the rating lives in the facts band directly below, labelled as a sample in the demo). Mobile: photo top 58svh, field below, headline overlapping the photo's lower edge, Book button full width.

FORM: grounded candidate 5 of 7 (professional colour carton and shade system); seed:bd31b7a336c9b1c9. Signature interaction: menu tabs as shade swatches; the menu's colour field changes per category. Dealt moment: word-highlight on the about statement. Motion grammar: one hero entrance (photo clip reveal, headline rise), hover zooms 1.02, presses 0.97.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
