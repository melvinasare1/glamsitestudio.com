---
name: Salon
description: Glam Site Studios' template for hair, nail, lash and brow, and makeup businesses, laid out like the floor plan of a neighbourhood beauty house.
colors:
  ink: "#17140f (owner main colour)"
  terracotta: "#c1502e (owner accent colour)"
  ivory: "#faf6ef (fixed)"
typography:
  display:
    fontFamily: "Bricolage Grotesque 600 (owner font 'modern'); Fraunces 600 ('elegant'); rounded stack ('soft')"
    use: "headings, names, category names, short reviews, the door's label"
    h1: "clamp(3rem, 1.6rem + 4.6vw, 6rem); clamp(2.25rem, 1.6rem + 2.4vw, 3.75rem) past 44 characters; both capped by the longest word"
  body:
    fontFamily: "Instrument Sans (400-700)"
    use: "everything else"
---

# Salon

**North star: "The House Plan".** The page is the floor plan of a
neighbourhood beauty house. Sections are adjoining rooms that share thin ink
walls, photos fill whole rooms, and one terracotta front door stands ajar.

Salon serves several kinds of business, so the idea is about the building, not
about hair or nails. It should feel clear, grounded and easy to find your way
around.

## What makes it Salon

1. **Walls, not cards.** Sections and items are divided by 1px ink lines and
   touch each other. Nothing floats, casts a shadow or has rounded corners.
2. **The front door.** The one terracotta block is a door on its hinge, open
   24 degrees. It is always the way to book. It appears twice: beside the hero
   photo and at the close.
3. **Walls are straight, handles are round.** Buttons are pills or circles.
   Plain navigation and contact links are text. Rooms are never round.
4. **The spine.** From `lg`, prices, team, questions, visit and contact share
   one wall a third of the way across.

## Colour

Three colours, each used at an opacity for anything quieter. White appears only
as text on a ground where ivory falls short of 4.5:1 (such as the terracotta).
Any other colour on the page comes from photos. `look.ts` decides where the
owner's two colours land:

| Role | Default | Rule |
| --- | --- | --- |
| Text and walls | ink | Main colour, or default ink if it has under 7:1 on ivory |
| Dark rooms (prices, reviews, close) | ink | Main colour, always; text adapts |
| Door and Book in the header | terracotta | Accent, then main colour, then ink: the first that can be told from ivory |
| Behind the open door | ink at the hero, ivory at the close | Swapped if the door would disappear |
| Ground | ivory | Fixed |

Terracotta means "book" and nothing else. Don't use it for headings, icons,
rules or tints. The map is greyscale so it stays inside the palette.

## Page order

| Section | Ground | Layout |
| --- | --- | --- |
| Header | ivory | Name or logo, links (menu below `lg`), Book |
| Hero (`hero`) | ivory | Headline, photo and door as three rooms (5:5:2), then today's hours, address and category links |
| About (`about`) | ivory | Words 5, photo 7; facts as small rooms below |
| Prices (`services`) | ink | Heading and category buttons stay in view on the left; every price on the right |
| Shop (`shop`) | ivory | Products as adjoining rooms, basket |
| Team (`team`) | ivory | A directory of large names; photo rooms if anyone has a photo |
| Gallery (`gallery`) | ivory | Photos wall to wall in rows of two and three, uneven widths |
| Reviews (`reviews`) | ink | Rooms that scroll sideways when there are more than fit |
| Questions (`faqs`) | ivory | Native `<details>` |
| Visit (`visit`), Contact (`contact`) | ivory | Hours beside the map, then details beside the form |
| Close (`booking`) | ink | Large heading and the door |
| Footer | ivory | Name, address, links, policies |

Sections that are hidden or empty are left out, along with their links.

## Content rules

- `galleryRows` never leaves one photo alone on the last row (unless it is the
  only photo). Rooms crop from the upper middle, where faces are.
- Headlines shrink to fit their longest word, so they never overflow.
- With no hero photo, the headline takes the photo's room and the door stays.
- With more than eight categories, the hero links to the price list instead of
  listing them all.
- Reviews show stars only when the owner gave a rating. Never average or assume
  one.
- Invented reviews and facts carry a `SampleNote`, on the demo and on any site
  still showing them. Team and gallery notes are for the demo only.

## Interaction and motion

- **Door:** swings from shut to ajar once on load (900ms), opens to 40 degrees
  on hover (420ms). Nothing else animates on load or scroll.
- **Prices:** category buttons filter the list. A link to a category clears the
  filter first, so it always lands. Each service has a Book link; on our own
  booking page it opens with that service chosen (`?service=`). With online
  booking off, those links are left out.
- **Basket:** a native modal `<dialog>` (`Modal.tsx`), so focus,
  Escape and the inert page come from the browser. Hair Studio shares
  `CartDrawer`; check it when changing either file.
- **Menu:** closes on a choice, Escape, a tap outside, or tabbing out, and
  Escape returns focus to the button.
- Scrolling is native. In-page links glide with CSS.
- `prefers-reduced-motion`: the door stays ajar, and all movement is off.

## Responsive behaviour

- **Phone:** headline, then the photo and door side by side in one row, so the
  door is on the first screen. Hours and address share a row. Category buttons
  become a strip that sticks under the header. A gallery row of three becomes
  one wide photo over two.
- **From `lg` (1024px):** the spine and the three-room hero.
- **Past 1760px:** the plan stops growing and gets outer walls.

## Don't

- Don't add rounded cards, shadows, gradients, scrims or text over photos.
- Don't add a second door-coloured element that isn't booking.
- Don't add small capitals above headings, section numbers, or icons beside
  every line.
- Don't add template-only content fields.

## Differences from the nearest templates

- **Luxe:** a premium beauty campaign for one kind of salon. Salon is plainer,
  works for four business types, and is built around finding things.
- **Petal Press:** illustration, texture and many colours. Salon has no
  illustration and three colours.
- **Exhibit:** also square and ruled, but photos hang with space around them
  like works on a wall. In Salon photos fill the rooms and the walls touch.

## Demo assets

`house-*.webp`, `work-*.webp` and `gallery-5.jpg` in `public/templates/salon/`
are used by the demo. The first two groups are free-licence Unsplash photos:
1713180760639 (hero), 1626383137804 (interior), 1761819921345 (twists),
1613730317928 (cornrows), 1709675154074 (afro), 1662850886700 (curls). The older
`hero.jpg`, `about.jpg` and `gallery-1` to `4` stay in case a saved site still
points at them. `shop-*.webp` are the product pictures, also free-licence
Unsplash photos: 1648827966041 (bob), 1745975980824 (long wave), 1704307068094
(shampoo), 1608571424266 (oil), 1631438414076 (mask), 1634082983637 (combs).
The Hair Studio pictures are never used here.
