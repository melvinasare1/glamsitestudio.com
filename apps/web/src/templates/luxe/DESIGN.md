# Luxe

**North star:** a private hair house, built around the parting.

A hair parting is one precise line that everything falls either side of. Luxe
gives the page that line, off-center at 36% of the page column. The headline
falls either side of it, the gallery slides out from it and the price list
hangs along it. The mood is a premium beauty campaign: one strong photograph,
large sharp type and plain, readable detail.

Scope: `src/templates/luxe/` only. The December 2026 refresh replaced the first
Luxe (gradient hero, pill buttons, rounded cards, a gold label above every
heading). It kept the palette, the hero photograph and the serif voice.

## Color

Three interface colors. Nothing else is introduced; muted text and hairlines
are these colors thinned (76% and 20%).

| Role | Default | Token | Source | Used for |
| --- | --- | --- | --- | --- |
| Main | espresso `#2a1e16` | `--lx-main` | owner's main color | header, About, close, footer |
| Accent | champagne `#d4af7c` | `--lx-accent` | owner's accent color | Book buttons, the parting line, the reviews field |
| Neutral | cream `#f8f5ee` | `--lx-cream` | fixed | page ground, text on dark |

`palette.ts` keeps any owner choice readable:

- Text on a colored ground is espresso or cream, whichever contrasts more. A
  few mid-tones leave both under 4.5:1; those get black or white.
- Body text on cream is the main color if it reaches 7:1, otherwise espresso.
- The hero shade over a photo is the main color only if it is dark (9:1
  against cream), otherwise espresso. Text over a photo is always cream.
- A button and the line use the accent unless it sits too close to its ground
  (under 1.8:1), then they switch to the ground's text color.

The owner's footer color setting is not read; the footer is the main color.
Photographs can hold any color. The shared form's error message stays red.

## Type

- **Playfair** (400, optical-size axis) for headings, names, the lead review
  and the wordmark. It succeeds Playfair Display, Luxe's first face: finer at
  headline size, sturdier when small. Tracking tightens with size, to -0.035em.
- **Instrument Sans** for everything else, including service names and prices.
  Body is 17px and nothing is under 14px. No capitals, no letterspaced labels.
- The owner's font choice changes headings only: "modern" uses Instrument Sans,
  "soft" the shared rounded stack.

## Signatures

1. **The parted headline.** `PartedHeadline` splits the owner's headline at its
   own punctuation near the middle, or at the most central space. The second
   half hangs from a 1px line at the parting, which runs down past the booking
   button. Phones drop the line and set the second half to the right margin.
   Three sizes, chosen by the longest half. Used **twice only**: to open the
   page and to close it.
2. **The uneven fall.** The gallery starts at the parting and runs off the
   right edge; every second photo is smaller and hangs lower.

## Page

Hero, gallery, about, prices, team, reviews, FAQs, visit and contact, close,
footer. A section appears only when it is switched on and has content.

- **Hero:** full-bleed photo with a shade at the head and foot. The headline,
  tagline, subheadline, Book and "See prices" sit in the lower part. Without a
  photo it is a shorter espresso field.
- **About:** photo and story split 50/50 on the main color; the photo stays in
  view beside a long story. Facts are a ruled list.
- **Prices:** grouped by category. The categories filter the list: a column
  beside it from 1024px, a swipeable row on phones. Every bookable service has
  its own Book button.
- **Team:** with no photos, a roster of very large names. If anyone has a photo,
  everyone gets a 4:5 frame, with an initial on the accent for those without.
- **Reviews:** the accent field. The first review is set large, sized by its
  length; the rest follow in two columns. Ratings are written out.
- **Visit:** address, hours, contact, then a grayscale map and the shared form.

Shapes are square. There are no cards, shadows or decorative icons.

## Behavior

- Book buttons use `bookingHref`. Service buttons add `?service=` on our own
  booking page; partner links are used as they are. With booking off, service
  buttons are hidden and Book leads to contact, or to the phone or email if
  contact is hidden too.
- The header is clear over the hero and solid after it. Book stays in the bar at
  every size; a label over 18 characters becomes "Book now" there. Below 1024px
  the links open as a sheet that holds focus and closes with Escape.
- The gallery swipes, takes arrow keys, and has arrow buttons from 1024px.
- One piece of motion: from 768px, on arrival, the halves of the headline draw
  apart and the line is drawn down between them. Only position moves, so the
  text is never hidden. Reduced motion turns it off.
- `SampleNote` labels invented facts and reviews in the demo and on sites still
  showing them (`data.samples`), and the photos in the demo.

## Responsive

768px: the parting line appears and the hero foot takes two columns. 1024px:
full navigation, gallery beside its heading, About split, sticky price filters.
The page column stops at 1536px; the gallery and photos still reach the edges.
Checked at 320, 390, 768, 1024, 1440 and 1920px.

## Kept apart from

- **Atelier:** no split hero field or color-changing menu.
- **Exhibit:** no numbered labels or mono type.
- **Lido:** no painted name or tiles.
- **Pivot:** no curves, numbered sections or movement language.

## Demo

"Luxe Hair Studio" is fictional. The hero and About photos are the originals,
with a phone crop of the hero. The gallery and team are crops of free Unsplash
photos, kept in `apps/web/public/templates/luxe/`:

| File | Unsplash photo |
| --- | --- |
| `work-braids` | `1709672262859-68cb9b39ae4f` |
| `work-cornrows` | `1613730317928-246094cb6a82` |
| `work-afro` | `1748290880596-2a2c80530bc0` |
| `work-waves` | `1645736279976-59f8fd22720c` |
| `work-low-bun` | `1535997018565-142937b9e38d` |
| `work-curls` | `1767884022291-3c4f75cd7833` |
| `team-ama` | `1508002366005-75a695ee2d17` |
| `team-esi` | `1783013953311-b694da1bf26c` |
| `team-nia` | `1785088602176-468cf253fa5b` |

The people pictured have nothing to do with the salon, so the demo labels both
sections as sample photos. The team's names and roles are invented, and an
owner's site never borrows the team.
