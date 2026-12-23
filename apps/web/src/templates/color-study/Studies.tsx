import { Photo, TextLink, container, h2 } from "./parts";
import { INK, type Pigment } from "./pigment";
import styles from "./study.module.css";

type Item = { image: string; caption: string };

/** Photos on show before "See more". */
const FIRST = 7;

function Board({ items, offset, pigments }: { items: Item[]; offset: number; pigments: Pigment[] }) {
  return (
    <ul className={styles.studies}>
      {items.map((item, index) => {
        const film = pigments[(index + offset) % pigments.length];
        return (
          <li key={`${item.image}-${index}`} data-cut={index % 7} className={styles.study}>
            <figure>
              <div className={styles.studyFrame}>
                <div className={styles.studyCut}>
                  <Photo src={item.image} alt={item.caption || `Hair color, photo ${index + offset + 1}`} sizes="(min-width: 1024px) 50vw, (min-width: 640px) 60vw, 92vw" />
                </div>
                <span aria-hidden className={`${styles.film} ${styles.blend}`} style={{ background: film.color }} />
              </div>
              {item.caption ? (
                <figcaption aria-hidden className="mt-3 max-w-[34ch] text-[1rem] font-medium leading-snug">
                  {item.caption}
                </figcaption>
              ) : null}
            </figure>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The portfolio: close hair details in deliberately different cuts and
 * sizes. A strip of colored film laps one edge of each; pointing at the photo
 * slides the film away so the true color shows.
 */
export function Studies({ heading, items, instagram, pigments }: { heading: string; items: Item[]; instagram: string; pigments: Pigment[] }) {
  // Films sit on people's work, so only see-through pigments are used: a dark sheet would hide the hair.
  const clear = pigments.filter((film) => film.text === INK);
  const films = clear.length ? clear : pigments;
  const first = items.slice(0, FIRST);
  const more = items.slice(FIRST);
  return (
    <section id="work" aria-labelledby="work-title" className="overflow-hidden py-20 lg:py-32">
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="work-title" className={h2}>
            {heading}
          </h2>
          {instagram ? <TextLink href={instagram}>More on Instagram</TextLink> : null}
        </div>
        <Board items={first} offset={0} pigments={films} />
        {more.length ? (
          <details className={styles.more}>
            <summary className={`${styles.link} mt-12 cursor-pointer`}>
              See {more.length} more {more.length === 1 ? "photo" : "photos"}
            </summary>
            <Board items={more} offset={FIRST} pigments={films} />
          </details>
        ) : null}
      </div>
    </section>
  );
}
