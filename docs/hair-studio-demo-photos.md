# Hair Studio demo photos

The Hair Studio demo (`hairStudioDemo()` in `packages/shared/src/demo.ts`) needs, for each of the
five wigs, **one portrait** (the figure standing on the ring) and **one turnaround sheet** (8 views
that become the 360° spin). They are AI-generated pictures of fictional women. Make all of them in
**one ChatGPT chat** so the light and backdrop match, and make each wig's sheet straight after its
portrait so it's the same woman.

Save the downloads into `apps/web/public/templates/hair-studio/source/` with these names (PNG, JPG
or WebP are all fine):

| Wig | Portrait | Turnaround sheet |
| --- | --- | --- |
| Sleek bob | `bob-portrait` | `bob-sheet` |
| Long body wave | `long-wave-portrait` | `long-wave-sheet` |
| Honey pixie | `pixie-portrait` | `pixie-sheet` |
| Kinky afro | `afro-portrait` | `afro-sheet` |
| Knotless braids | `braids-portrait` | `braids-sheet` |
| Add-ons | `scarf`, `shampoo`, `lace-tint` | |

Then `apps/web/scripts/prepare-look-photos.swift` cuts the people out (macOS's built-in subject
lifting), slices each sheet into 8 frames, lines them up, and writes the files the demo uses.

## 1. Portrait (one per wig)

> Photorealistic e-commerce beauty portrait of a fictional woman, head and shoulders, 3:4 portrait,
> centred, eye-level camera, 85mm lens, soft diffused front light, plain warm ivory seamless studio
> backdrop (#efe9e1), fitted camel-coloured crew-neck top, calm confident expression, natural makeup, sharp focus on
> hair texture, no text, no jewellery. She is wearing **[wig]**.

| Wig | Woman | Wig description |
| --- | --- | --- |
| bob | Black British woman, late 20s | sleek, glossy, jaw-length black blunt-cut bob with a centre part |
| long-wave | Mixed-race woman, 30s | 24-inch dark-brown long body waves |
| pixie | Black woman, 40s | honey-blonde textured pixie with a side-swept fringe |
| afro | Dark-skinned woman, 20s | full, rounded 4C kinky afro |
| braids | Black woman, 30s | waist-length dark knotless braids |

## 2. Turnaround sheet (straight after each portrait)

> Now make a photorealistic turnaround sheet of the same woman wearing the same wig and the same
> camel top, same lighting and plain warm ivory backdrop. 8 views in a 4×2 grid, every view the same size and scale, head
> and shoulders, with clear space between views. She turns clockwise in 45° steps, reading left to
> right along the top row, then left to right along the bottom row:
> top row: front, front-right three-quarter, right profile, back-right three-quarter;
> bottom row: back, back-left three-quarter, left profile, front-left three-quarter.
> Landscape 1536×1024, no text, no labels, no grid lines.

If the views come out of order, or she changes between views, ask again: "same woman, same wig,
keep the order exactly as listed". It's fine if the views touch; the script cuts the sheet into its
4×2 grid.

**Why camel, not ivory:** the cut-out separates her from the backdrop by colour. An ivory top on the
ivory backdrop disappears from behind (the back view loses her shoulders), so the top must contrast
with the backdrop. Keep the same top in the portrait and the sheet so the ring and the spin match.

## 3. Add-on stills

> Photorealistic product photo, centred, soft diffused light, plain warm ivory seamless backdrop
> (#efe9e1), square crop, no text, no logos or brand names: **[product]**.

| File | Product |
| --- | --- |
| `scarf` | a folded champagne silk hair scarf |
| `shampoo` | an amber glass shampoo bottle with a pump |
| `lace-tint` | a slim frosted spray bottle |
