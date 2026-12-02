---
version: 1
slug: "src-templates-lido-lidosite-tsx"
primary_target: "src/templates/lido/LidoSite.tsx"
related_targets: []
---

# Surface: Lido template (one-page hair salon site, "Soft Modern Salon")

Scope: `src/templates/lido/`, template id `lido`, demo salon "Lido" (North Street, Bedminster, Bristol). Mode: Persuade.
Audience: clients arriving from Instagram on a phone who want a warm, friendly, stylish salon; owners of independent colour/cut/curl salons who want a site with personality that looks nothing like Atelier or Exhibit.
Job: feel the personality, see the work, read prices by category, meet the people, book in one tap from any screen.
Constraints: shared content schema only; every Book goes through bookingHref; owner photos any aspect; owner colours recomputed for legibility.
Memorable moment: the opening reads like the old café's shopfront: a butter-yellow fascia with LIDO painted on it, a photo "window" below, and one slim row of yellow tiles where the stall riser would be.
History: the first build (1 Dec 2026, glazed tile wall everywhere) was rejected by the owner as too literal. This is the redesign.

## Direction contract

THESIS: An independent salon in an old corner café. The café's 1960s yellow tiles are its story, told in a few places (the sign, the story photo, one tile riser, the close), not its interface. Refuses the tile-showroom first build, the pink beauty template, and Atelier's and Exhibit's worlds.

OWN-WORLD: Warm cream page and plum ink carry most of the site. Butter yellow is the signature colour, used in a few large moments (the fascia, the testimonials, the close). Deep plum is one dark moment (the price menu) plus the footer. Peach and sage are quiet tints only. Young Serif for headlines; Figtree for text; Shrikhand only for the painted shop-sign wordmark and the closing line. Buttons are simple plum, softly rounded and never tiles; links have an underline that draws in. Photography leads at large sizes. Hairlines, not cards.

STORY: Sees the shopfront and a real salon moment; reads that Lido kept the yellow tiles; scans what they're good at; reads the menu; swipes through recent work; meets the stylists; reads what clients said; gets answers; finds the door; books.

FIRST VIEWPORT: Cream header; on phones the small wordmark always shows, from md up it appears once the painted sign scrolls away (the nav closes up while it is hidden). A full-width butter fascia with "Lido" painted huge in plum Shrikhand and the address in small type. Below it, the H1 in Young Serif on the left and the intro, Book button and "See prices" on the right. Then the window: two warm photos side by side (a stylist at work, a cut), under them two courses of flat butter brick-tile in a running bond, matching the story photograph; on desktop the window fills at least 40% of the first screen and the tile row shows. Phone: compact fascia, H1, intro and Book in the first screen, then the photo.

FORM: seed: none (pinned) — the owner pinned the brand and redesign direction in their words: "Keep the brand concept, redesign the execution", "The tiles should become a subtle visual signature rather than the entire design system." and, for the opening, "Rethink the hero (memorable, strong photography, clear booking, great on mobile)".
Signature interaction: the menu's category tabs, with an underline that slides between them and rows that re-set in a short stagger; the gallery as a swipeable rail of varied widths that opens a full-screen viewer. Motion grammar: tab underline slide, row stagger, rail scroll, viewer crossfade; nothing else moves.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
