/**
 * Draws the Petal Press template's linocut flowers and writes them to
 * src/templates/petal-press/blooms.ts. Run from apps/web:
 *
 *   node scripts/petal-press-blooms.mjs
 *
 * Every shape is a polygon with slightly uneven corners, the way a knife
 * leaves lino. The numbers are seeded, so running it again gives the same art.
 *
 * Each flower has the layers a two-block print has:
 *   leaf   stems and leaves (leaf ink)
 *   petals the colour block, one path per ring, outermost first
 *   cuts   gouge marks carved out of the colour (shows the paper)
 *   key    the dark block, printed last
 */
import { writeFileSync } from "node:fs";

let seed = 7;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const jig = (n) => (rnd() - 0.5) * 2 * n;
const TAU = Math.PI * 2;
const f = (n) => String(Math.round(n));
const poly = (pts) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;
/** Put local points (y pointing outwards) at angle `a` around (cx, cy). */
const place = (pts, a, cx = 0, cy = 0) =>
  pts.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);

/** A petal from r0 to r1, `w` wide, widest at `belly` (0-1), tip shape by name. */
function petal(r0, r1, w, belly = 0.68, tip = "round", j = 2) {
  const len = r1 - r0;
  const at = (t) => {
    const b = t < belly ? Math.sin((t / belly) * (Math.PI / 2)) : Math.cos(((t - belly) / (1 - belly)) * (Math.PI / 2) * 0.86);
    return (w / 2) * Math.max(0.16, b);
  };
  const ts = [0, 0.18, 0.4, 0.6, 0.78, 0.92];
  const left = ts.map((t) => [-at(t) + jig(j), r0 + len * t + jig(j)]);
  const right = ts.map((t) => [at(t) + jig(j), r0 + len * t + jig(j)]).reverse();
  const tips = {
    round: [[-w * 0.13, r1 - len * 0.01], [w * 0.14, r1]],
    notch: [[-w * 0.26, r1], [-w * 0.05, r1 - len * 0.1], [w * 0.07, r1 - len * 0.02], [w * 0.2, r1 - len * 0.09], [w * 0.3, r1 - len * 0.01]],
    point: [[jig(3), r1 + len * 0.05]],
  }[tip];
  return [...left, ...tips.map(([x, y]) => [x + jig(j), y + jig(j)]), ...right];
}

/** One gouge: starts blunt, runs out to a point. */
function gouge(r0, r1, w, x = 0, bend = 0) {
  const m = r0 + (r1 - r0) * 0.35;
  return [[x - w * 0.35, r0], [x + w * 0.4, r0 + 1], [x + bend * 0.5 + w * 0.5, m], [x + bend, r1], [x + bend * 0.5 - w * 0.5, m + 3]];
}

const ring = (n, make, offset = 0, cx = 0, cy = 0) =>
  Array.from({ length: n }, (_, i) => poly(place(make(i), (i / n) * TAU + offset + jig(0.02), cx, cy))).join("");

const blob = (cx, cy, r, n = 11, j = 0.08) =>
  poly(Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * TAU) * r * (1 + jig(j)), cy + Math.sin((i / n) * TAU) * r * (1 + jig(j))]));

const dots = (count, rMax, size) =>
  Array.from({ length: count }, (_, i) => {
    const r = rMax * Math.sqrt((i + 0.5) / count);
    const a = i * 2.39996;
    return blob(Math.cos(a) * r, Math.sin(a) * r, size * (0.75 + rnd() * 0.5), 5, 0.2);
  }).join("");

/* ---------- flower heads, about 190 units in radius, centred on 0,0 ---------- */

function marigold() {
  const rings = [
    { n: 15, r0: 60, r1: 190, w: 72 },
    { n: 13, r0: 46, r1: 150, w: 66 },
    { n: 11, r0: 30, r1: 112, w: 58 },
    { n: 8, r0: 14, r1: 74, w: 50 },
    { n: 5, r0: 2, r1: 40, w: 38 },
  ];
  return {
    petals: rings.map((r, k) => ring(r.n, () => petal(r.r0, r.r1, r.w, 0.74, "notch", 2), k * 0.21)),
    cuts: rings
      .slice(0, 4)
      .map((r, k) => ring(r.n, () => gouge(r.r1 - 10, r.r1 - 32, 6, jig(5), jig(4)), k * 0.21))
      .join(""),
    key: rings
      .slice(0, 4)
      .map((r, k) => ring(r.n, () => gouge(rings[k + 1].r1 - 6, rings[k + 1].r1 + 17, 9, jig(3), jig(3)), k * 0.21 + Math.PI / r.n))
      .join(""),
  };
}

function poppy() {
  return {
    petals: [
      ring(4, () => petal(4, 190, 236, 0.66, "notch", 5), 0.4),
      ring(4, () => petal(4, 150, 178, 0.68, "notch", 4), 0.4 + Math.PI / 4),
    ],
    cuts:
      ring(28, (i) => gouge(172 - (i % 3) * 8, 128 - (i % 4) * 9, 7, 0, jig(8)), 0.1) +
      ring(20, (i) => gouge(130 - (i % 2) * 8, 96 - (i % 3) * 5, 6, 0, jig(5)), 0.25),
    key:
      ring(22, (i) => gouge(38, 74 + (i % 3) * 10, 8, 0, jig(5))) +
      ring(22, (i) => blob(0, 82 + (i % 3) * 10, 6.5, 6, 0.18).slice(1, -1).split("L").map((p) => p.split(" ").map(Number)), 0) +
      blob(0, 0, 34, 12, 0.05),
    eye: ring(8, () => gouge(26, 5, 6)),
  };
}

function daisy() {
  return {
    petals: [ring(13, () => petal(30, 192, 60, 0.7, "round", 2.5)), ring(13, () => petal(26, 158, 44, 0.7, "point", 2), Math.PI / 13)],
    cuts: ring(13, () => gouge(178, 112, 7, -8, 3)) + ring(13, () => gouge(170, 124, 6, 9, -3)) + ring(13, () => gouge(140, 92, 6), Math.PI / 13),
    key: blob(0, 0, 58, 18, 0.05) + ring(13, () => gouge(56, 88, 9), 0.12),
    eye: dots(34, 48, 4.4),
  };
}

function anemone() {
  return {
    petals: [ring(8, () => petal(14, 190, 128, 0.64, "round", 4)), ring(6, () => petal(10, 138, 104, 0.64, "round", 3), 0.3)],
    cuts: ring(8, () => gouge(172, 98, 8, -20, 8)) + ring(8, () => gouge(178, 86, 9, 0, 0)) + ring(8, () => gouge(170, 100, 8, 21, -8)) + ring(6, () => gouge(118, 70, 7), 0.3),
    key: ring(30, (i) => gouge(24, 50 + (i % 2) * 9, 5)) + ring(30, (i) => blob(0, 58 + (i % 2) * 10, 5, 5, 0.2).slice(1, -1).split("L").map((p) => p.split(" ").map(Number))) + blob(0, 0, 25, 10, 0.06),
    eye: dots(9, 16, 3.4),
  };
}

function tulip() {
  // Side view: three petals standing up. Flipped, because petals grow along +y.
  const up = (pts, a, x = 0) => place(pts, Math.PI + a, x, 130);
  const side = (a, x) => poly(up(petal(0, 285, 128, 0.5, "point", 3), a, x));
  return {
    petals: [side(-0.4, -10) + side(0.4, 10), side(-0.17, -34) + side(0.17, 34), poly(up(petal(0, 262, 156, 0.46, "point", 3), 0))],
    cuts:
      [-34, -16, 0, 17, 35].map((x, i) => poly(up(gouge(214 - Math.abs(x) * 1.7, 84 + (i % 2) * 22, 8, x, -x * 0.5), 0))).join("") +
      [-1, 1].map((s) => poly(up(gouge(246, 150, 8, s * 14, 0), s * 0.4, s * 10)) + poly(up(gouge(222, 140, 7, s * 34, 0), s * 0.4, s * 10))).join(""),
    key: [-40, -20, 0, 20, 40].map((x, i) => poly(up(gouge(6, 64 + (i % 2) * 26, 11, x * 0.6, x * 0.35), 0))).join(""),
  };
}

/* ---------- stems and leaves, below a head centred at 0,0 ---------- */

const stem = (len, bend = 0, w = 13) => {
  const l = [], r = [];
  for (let i = 0; i <= 7; i++) {
    const t = i / 7;
    const x = Math.sin(t * Math.PI) * bend + jig(1.5);
    l.push([x - w / 2, 60 + len * t]);
    r.push([x + w / 2, 60 + len * t]);
  }
  return poly([...l, ...r.reverse()]);
};
const leaf = (x, y, a, len, w, tip = "point") => ({
  shape: poly(place(petal(0, len, w, 0.45, tip, 2.5), a, x, y)),
  veins:
    poly(place(gouge(12, len * 0.92, 6), a, x, y)) +
    [0.28, 0.42, 0.56, 0.7]
      .map((t) => [-1, 1].map((s) => poly(place(place(gouge(5, w * 0.36, 5), s * -0.85, 0, len * t), a, x, y))).join(""))
      .join(""),
});
const RIGHT = -Math.PI / 2, LEFT = Math.PI / 2;
const plants = {
  marigold: () => [leaf(0, 330, RIGHT - 0.55, 165, 56), leaf(0, 390, LEFT + 0.5, 170, 58), leaf(0, 255, LEFT + 0.6, 120, 42)],
  poppy: () => [leaf(8, 380, RIGHT - 0.7, 185, 50), leaf(6, 420, LEFT + 0.75, 175, 48)],
  daisy: () => [leaf(0, 300, RIGHT - 0.4, 150, 64), leaf(0, 360, LEFT + 0.35, 165, 66)],
  anemone: () => [leaf(0, 270, RIGHT - 0.7, 130, 44), leaf(0, 270, LEFT + 0.7, 130, 44), leaf(0, 410, RIGHT - 0.5, 160, 54), leaf(0, 410, LEFT + 0.5, 160, 54)],
  tulip: () => [leaf(0, 520, Math.PI + 0.42, 360, 76), leaf(0, 520, Math.PI - 0.36, 310, 72)],
};

/** A leafy branch, 0,0 at its foot, growing up 520. */
function sprig() {
  const items = [];
  for (let i = 0; i < 6; i++) {
    const y = -70 - i * 72;
    const len = 150 - i * 13;
    items.push(leaf(0, y, RIGHT - 0.55 - i * 0.03, len, 52 - i * 3), leaf(0, y - 30, LEFT + 0.55 + i * 0.03, len, 52 - i * 3));
  }
  items.push(leaf(0, -480, Math.PI, 110, 42));
  const s = [];
  for (let i = 0; i <= 8; i++) s.push([-5 + jig(1.5), -i * 62]);
  for (let i = 8; i >= 0; i--) s.push([5 + jig(1.5), -i * 62]);
  return { leaf: poly(s) + items.map((l) => l.shape).join(""), cuts: items.map((l) => l.veins).join("") };
}

/** Ridges the gouge leaves around a print: short strokes in the block's margin. */
function chatter(rx, ry, cx, cy, n) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU + jig(0.08);
    const k = 1 + rnd() * 0.16;
    const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
    return poly(place(gouge(-14 - rnd() * 14, 12 + rnd() * 12, 5), a + Math.PI / 2 + jig(0.5), x, y));
  }).join("");
}

const heads = { marigold, poppy, daisy, anemone, tulip };
const out = {};
for (const [name, make] of Object.entries(heads)) {
  const head = make();
  const leaves = plants[name]();
  out[name] = {
    ...head,
    eye: head.eye ?? "",
    stem: stem(430, name === "poppy" ? 16 : name === "marigold" ? -8 : 0) + leaves.map((l) => l.shape).join(""),
    veins: leaves.map((l) => l.veins).join(""),
  };
}
const SPRIG = sprig();
const ts = `/* Generated by apps/web/scripts/petal-press-blooms.mjs. Edit that, not this. */

export type Bloom = { petals: string[]; cuts: string; key: string; eye: string; stem: string; veins: string };

export const BLOOM_NAMES = ${JSON.stringify(Object.keys(out))} as const;
export type BloomName = (typeof BLOOM_NAMES)[number];

/** Heads are centred on 0,0 and about 190 units in radius; stems run down to y = 490. */
export const BLOOMS: Record<BloomName, Bloom> = ${JSON.stringify(out, null, 2)};

/** A leafy branch: 0,0 at its foot, growing up to y = -590. */
export const SPRIG = ${JSON.stringify(SPRIG, null, 2)};

/** Gouge ridges around a head, and around a whole stemmed plant. */
export const CHATTER = ${JSON.stringify({ head: chatter(222, 222, 0, 0, 46), plant: chatter(205, 375, 0, 150, 60) }, null, 2)};
`;
writeFileSync(process.argv[2] ?? "src/templates/petal-press/blooms.ts", ts);
