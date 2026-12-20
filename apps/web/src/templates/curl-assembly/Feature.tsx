import { DepartmentHead, Photo, TextLink, container, quiet, type Department } from "./parts";
import styles from "./ca.module.css";

type Item = { image: string; caption: string };

/**
 * Three spread layouts the gallery cycles through, so a long gallery reads
 * like turning pages rather than a grid. Each entry is one photo slot:
 * its column span and crop on wide screens.
 */
type Spread = {
  slots: string[];
  grid: string;
  /** Where the captions go when they sit inside the spread instead of under it. */
  caption?: string;
};

const SPREADS: Spread[] = [
  {
    // One tall portrait beside two landscapes.
    grid: "md:grid-flow-dense",
    slots: [
      "md:col-span-7 md:row-span-2 aspect-[4/5] md:aspect-auto md:h-full",
      "md:col-span-5 aspect-[4/3]",
      "md:col-span-5 aspect-[4/3]",
    ],
  },
  {
    // Three portraits, the middle one dropped like a staggered column.
    grid: "",
    slots: ["md:col-span-4 aspect-[3/4]", "md:col-span-4 aspect-[3/4] md:mt-20", "md:col-span-4 aspect-[3/4]"],
  },
  {
    // A detail and a big close crop, offset, with the captions in the space under the detail.
    grid: "md:grid-flow-dense",
    slots: ["md:col-span-5 aspect-square md:mt-24", "md:col-span-7 md:row-span-2 aspect-[5/6]"],
    caption: "col-span-2 md:col-span-5 md:col-start-1 md:self-start",
  },
];

const LONE: Spread = { grid: "", slots: ["md:col-span-8 aspect-[4/3]"] };

/** Captions read as one paragraph, so each ends with exactly one full stop. */
function sentence(caption: string) {
  const trimmed = caption.trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function spreads(items: Item[]) {
  const out: { layout: Spread; items: { item: Item; number: number }[] }[] = [];
  let index = 0;
  let turn = 0;
  while (index < items.length) {
    const layout = SPREADS[turn % SPREADS.length];
    const chunk = items.slice(index, index + layout.slots.length).map((item, offset) => ({ item, number: index + offset + 1 }));
    // A short last spread gets a layout made for its count, so no slot is left empty.
    const fitted = chunk.length === layout.slots.length ? layout : chunk.length === 2 ? SPREADS[2] : LONE;
    out.push({ layout: fitted, items: chunk });
    index += chunk.length;
    turn += 1;
  }
  return out;
}

function caption(items: { item: Item; number: number }[], className: string) {
  return (
    <figcaption className={`${styles.text} max-w-[80ch] text-[1rem] italic leading-relaxed md:text-[1.0625rem] ${className}`}>
      {items.map(({ item, number }) => (
        <span key={number} className="mr-3 inline">
          <span className={`${styles.captionNumber} not-italic`}>{number}</span> {sentence(item.caption)}
        </span>
      ))}
    </figcaption>
  );
}

/**
 * The photo feature: the gallery as magazine spreads with varied crops.
 * Photos are numbered, and each spread's captions are set together
 * underneath ("1 Wash and go on 3C curls. 2 …"), the way a magazine
 * credits a page, instead of a label under every frame.
 */
export function Feature({
  department,
  heading,
  items,
  instagram,
}: {
  department: Department;
  heading: string;
  items: Item[];
  instagram: string;
}) {
  return (
    <section
      id={department.id}
      aria-labelledby="feature-title"
      className="bg-[var(--ca-ink)] py-16 text-[var(--ca-paper)] md:py-28"
      style={{ "--ca-spot-text": "var(--ca-spot-on-ink)" } as React.CSSProperties}
    >
      <div className={container}>
        <DepartmentHead department={department.department} number={department.number} title={heading} titleId="feature-title" />

        <div className="mt-10 grid gap-14 md:mt-16 md:gap-24">
          {spreads(items).map((spread, spreadIndex) => {
            const captions = spread.items.filter(({ item }) => item.caption);
            return (
              <figure key={spreadIndex} className={`grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-6 ${spread.layout.grid}`}>
                  {spread.items.map(({ item, number }, slot) => {
                    const lone = spread.items.length === 1 || (slot === 0 && spread.items.length !== 2);
                    return (
                      <div
                        key={`${item.image}-${number}`}
                        className={`${styles.frame} ${lone ? "col-span-2" : "col-span-1"} ${spread.layout.slots[slot]}`}
                      >
                        <Photo
                          src={item.image}
                          alt={item.caption || `Photo ${number} of the work`}
                          sizes={slot === 0 ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 40vw, 50vw"}
                          position={slot % 2 ? "50% 40%" : "50% 30%"}
                        />
                        <span
                          aria-hidden
                          className={`${styles.display} absolute bottom-0 left-0 bg-[var(--ca-spot)] px-2 py-1 text-[1rem] !font-black leading-none text-[var(--ca-on-spot)]`}
                        >
                          {number}
                        </span>
                      </div>
                    );
                  })}
                  {captions.length ? caption(captions, spread.layout.caption ?? "col-span-2 mt-1 md:col-span-12 md:-mt-2") : null}
              </figure>
            );
          })}
        </div>

        {instagram ? (
          <p className={`${styles.text} mt-12 text-[1.125rem] ${quiet}`}>
            More of our work on <TextLink href={instagram}>Instagram</TextLink>
          </p>
        ) : null}
      </div>
    </section>
  );
}
