import Image from "next/image";
import { capPhoneDensity } from "../media";
import { SampleNote, h2, room } from "./parts";
import styles from "./salon.module.css";

type Work = { image: string; caption: string };

/**
 * Splits any number of photos into rows of two or three, so the last row is
 * always full: 5 → 2+3, 7 → 2+3+2, 4 → 2+2, 1 → 1.
 */
export function galleryRows<T>(items: T[]): T[][] {
  const rows: T[][] = [];
  let rest = items;
  for (let wide = false; rest.length; wide = !wide) {
    let size = wide ? 3 : 2;
    if (rest.length <= 3) size = rest.length;
    else if (rest.length - size === 1) size = size === 3 ? 2 : 3;
    rows.push(rest.slice(0, size));
    rest = rest.slice(size);
  }
  return rows;
}

/** Column shares for a row, so neighbouring rows never line up. */
const PAIRS = ["lg:grid-cols-[7fr_5fr]", "lg:grid-cols-[4fr_8fr]"];
const TRIOS = ["lg:grid-cols-[3fr_4fr_5fr]", "lg:grid-cols-[5fr_3fr_4fr]"];

/** The work, photos wall to wall like adjoining rooms, in rows of uneven widths. */
export function Gallery({ heading, items, sample }: { heading: string; items: Work[]; sample: boolean }) {
  const rows = galleryRows(items);
  return (
    <section id="gallery" aria-labelledby="gallery-title" className={styles.section}>
      <div className={`${room} flex flex-wrap items-end justify-between gap-x-10 gap-y-3 lg:py-14`}>
        <h2 id="gallery-title" className={h2}>
          {heading}
        </h2>
        <SampleNote show={sample}>Sample photos, for this demo.</SampleNote>
      </div>
      {rows.map((row, rowIndex) => {
        const layout = row.length === 3 ? TRIOS[Math.floor(rowIndex / 2) % 2] : row.length === 2 ? PAIRS[Math.floor(rowIndex / 2) % 2] : "";
        return (
          <ul key={rowIndex} className={`${styles.rooms} ${row.length > 1 ? "grid-cols-2" : ""} ${layout}`}>
            {row.map((item, index) => {
              // On a phone a row of three is one wide photo over two narrow ones.
              const wide = row.length === 1 || (row.length === 3 && index === 0);
              return (
                <li key={`${item.image}-${index}`} className={`flex flex-col ${wide && row.length > 1 ? "max-lg:col-span-2" : ""}`}>
                  <div className={`relative ${wide ? "aspect-[4/3]" : "aspect-[4/5]"} lg:aspect-auto lg:h-[clamp(24rem,40vw,42rem)]`}>
                    <Image
                      src={item.image}
                      alt={item.caption}
                      fill
                      sizes={capPhoneDensity(
                        // Tall rooms crop landscape photos, which are then drawn wider than the room.
                        row.length === 1 ? "100vw" : wide ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 60vw, 70vw"
                      )}
                      className="object-cover object-[50%_30%]"
                    />
                  </div>
                  {item.caption ? <p className="border-t border-[var(--sl-ink)] px-5 py-3 text-[0.9375rem] leading-snug md:px-8 lg:px-10">{item.caption}</p> : null}
                </li>
              );
            })}
          </ul>
        );
      })}
    </section>
  );
}
