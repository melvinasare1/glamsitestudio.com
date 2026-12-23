import { Photo, TextLink, container } from "./parts";
import styles from "./kiln.module.css";

/**
 * The work, on the ware shelves. Pieces are different sizes and all stand on
 * the same board, the way finished pots do, with what they are written
 * underneath. Four to a shelf on wide screens, two on phones.
 */
export function Shelves({ heading, items, instagram }: { heading: string; items: { image: string; caption: string }[]; instagram: string }) {
  return (
    <section id="work" aria-labelledby="work-title" className={`${styles.clay} pb-14 pt-4 md:pb-20`}>
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="work-title" className={`${styles.display} ${styles.h2}`}>
            {heading}
          </h2>
          {instagram ? <TextLink href={instagram}>More on Instagram</TextLink> : null}
        </div>
        <ul className={`${styles.shelves} mt-10 md:mt-14`}>
          {items.slice(0, 12).map((item, index) => (
            <li key={`${item.image}-${index}`}>
              <div className={`${styles.piece} ${styles.ware}`}>
                <Photo src={item.image} alt={item.caption || `Nail work, photo ${index + 1}`} sizes="(min-width: 768px) 33vw, 58vw" />
              </div>
              <p aria-hidden className={styles.board}>
                {item.caption}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
