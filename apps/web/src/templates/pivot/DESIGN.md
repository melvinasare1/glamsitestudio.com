# Pivot

Pivot is an independent nail studio in Richmond, Virginia, imagined as a
movement rehearsal room: precise, open, and always in motion. Its visual
signature is a set of thin orbital paths that bend around a calm, editorial
composition. The paths are drawn as SVG, so they stay crisp at every size and
do not depend on decorative stock art.

## Visual system

- Three-color default: deep aubergine `#28142d`, citron `#d5ef55`, warm white
  `#f8f7f1`. The first two use the shared brand color settings; the warm white
  is the page ground. Text on citron is selected for contrast.
- Georgia is the display voice. A plain sans serif carries navigation, service
  details and utility text. Oversized editorial type is balanced by small,
  measured labels and numbered sections.
- A line motif links the hero and the about section. It is not used as a
  repeated background texture. Grid breaks, image crops, and large empty areas
  supply the movement.
- Nail photography can show the full range of polish colors. Interface color
  remains restrained so the work itself can bring color into the page.

## Page and behavior

The single page follows the order hero, services, work, studio story, team,
reviews, FAQs, and visit/booking. Sections only appear when their shared
content is present and enabled. The header is quiet, with booking prominent.
Each bookable service
links to its service-specific booking URL when Glam Site booking is active.
FAQs use native disclosures; gallery images have captions and descriptive alt
text; the page includes a skip link and reduced-motion handling.

At phone width the composition stacks in its reading order, the header hides
the secondary links while leaving booking available, gallery becomes a varied
two-column grid, and service prices remain aligned with their names. No
template-specific content fields are introduced.

## Demo

The demo is Pivot Nail Studio, a fictional U.S. business in Richmond, Virginia.
Its address, service data, team, hours, reviews, and policies are illustrative
sample content. Nail imagery is hot-linked from Unsplash in `packages/shared/
src/demo.ts`; customer work and uploads continue to use the shared gallery
content.
