---
version: 1
slug: "heavenly-massage-heavenlymassagesite-tsx-f8d52bef"
primary_target: "src/templates/heavenly-massage/HeavenlyMassageSite.tsx"
related_targets: ["src/templates/heavenly-massage"]
---

# Heavenly Massage template (one-page site)

Scope: the whole one-page site for massage and wellness studios, `src/templates/heavenly-massage/`. Mode: Persuade.
Audience: clients arriving on a phone from Instagram, usually in the evening, looking for an hour of quiet; owners judge it by whether it makes a small studio look like a luxury boutique spa.
Job: understand the treatments and prices, trust the space, book a treatment.
Proof and content: the owner's own photos, treatment menu (services, durations, prices), story, reviews, opening hours, FAQs. Demo reviews read as placeholder (PRODUCT.md).
Constraints: shared content schema only (no template fields); owner's main, accent and footer colours and font choice must still apply; booking goes to the platform booking page (`?service=` supported), an external link, or `#contact`.

## Direction contract

THESIS: The page is one appointment. It opens in late-afternoon light and closes in lamplight, so scrolling feels like the hour slowing down. It refuses the category default of a beige hero with "Relax. Restore." over a row of equal treatment cards.

OWN-WORLD: Limewashed plaster grounds that deepen section by section, from warm stone (#ece3d7) through clay and oiled oak to near-black umber (#1d1511). Linen-soft hairlines, no cards or boxes. A light high-contrast display serif set large and low; a quiet grotesk for text; durations, prices and hours in tabular figures. One saturated colour only: candle amber, used for the live "open now" mark, focus and the primary action's flame.

STORY: The visitor sees the room, understands it is a calm private studio, chooses a treatment straight from the first screen, checks the price and length, reads the menu, the story and what other clients say, sees when it is open, and books.

FIRST VIEWPORT: Desktop: the room photo bleeds from the top-left edge across seven of twelve columns at full height; the right five columns are deep plaster carrying the headline (large, low), one line of subcopy and the booking strip: a list of featured treatments with duration and price, the selected one leading to "Continue to booking"; under it today's hours with the amber mark. Phone: photo first (about 55% of the screen), headline over its lower edge, booking strip directly below.

FORM: The Evening Hour, candidate 4 of 7 on the ordered list; seed:0b92eaa3267068e9. Raises: figures as the interface with one warm accent (from the nixie counter); one loudest element per section (from the Raygun layout desk); every layout snaps to one spacing module (from the azulejo hall); each treatment has its own address that links into booking (from the HyperCard stack).
Signature interaction: the page ground darkens from day to evening as the visitor scrolls (section grounds step darker; no scroll-jacking), and the booking strip's selection carries through to the treatment menu and the booking link.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
