import { Bloom } from "./Print";
import { PLANTING, inkStyle, type Inking } from "./look";
import { Photo, TextLink, container, h2 } from "./parts";
import styles from "./petal.module.css";

export type WorkItem = { image: string; caption: string };

type Tile = { kind: "photo"; item: WorkItem } | { kind: "print"; index: number };

/**
 * Photos and printed blocks laid in a half-drop repeat, the way a
 * block-printed cloth is: every other column starts half a block lower. The
 * blocks also fill the last row, so any number of photos ends square.
 */
function tiles(items: WorkItem[]): Tile[] {
  const photos = items.map((item): Tile => ({ kind: "photo", item }));
  if (items.length < 4) return photos;
  const total = Math.ceil((items.length + 2) / 4) * 4;
  const prints = total - items.length;
  const out = [...photos];
  const gap = total / prints;
  for (let i = 0; i < prints; i += 1) out.splice(Math.min(out.length, Math.floor(gap * i + gap / 2)), 0, { kind: "print", index: i });
  return out;
}

export function Work({ heading, items, inks, instagram }: { heading: string; items: WorkItem[]; inks: Inking[]; instagram: string }) {
  return (
    <section id="work" aria-labelledby="work-title" className="pb-12 pt-20 md:pb-16 md:pt-28">
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 id="work-title" className={`${h2} max-w-[12ch]`}>
            {heading}
          </h2>
          {instagram ? <TextLink href={instagram}>More on Instagram</TextLink> : null}
        </div>
        <ul className={`${styles.repeat} mt-10 md:mt-14`}>
          {tiles(items).map((tile, index) =>
            tile.kind === "photo" ? (
              <li key={`${tile.item.image}-${index}`}>
                <figure>
                  <div className="relative aspect-square overflow-hidden">
                    <Photo src={tile.item.image} alt={tile.item.caption || "Nail work from the studio"} sizes="(min-width: 1360px) 310px, (min-width: 1024px) 23vw, 46vw" />
                  </div>
                  <figcaption className={styles.caption}>{tile.item.caption}</figcaption>
                </figure>
              </li>
            ) : (
              <li key={`print-${tile.index}`} aria-hidden>
                <div className={`${styles.ground} flex aspect-square items-center justify-center`} style={inkStyle(inks[tile.index % inks.length])}>
                  <Bloom name={PLANTING[tile.index % PLANTING.length]} chatter className="w-[92%]" />
                </div>
              </li>
            ),
          )}
        </ul>
      </div>
    </section>
  );
}
