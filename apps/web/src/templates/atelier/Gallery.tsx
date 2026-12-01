import { Photo, TextLink, container, h2, label } from "./parts";
import styles from "./atelier.module.css";

/** Column × row spans for each photo. Two mirrored blocks of five tile a 12-column grid with no gaps. */
const SPANS: [number, number][] = [
  [5, 7],
  [7, 4],
  [3, 6],
  [4, 6],
  [5, 3],
  [7, 4],
  [5, 7],
  [4, 6],
  [3, 6],
  [5, 3],
];

/**
 * The salon's work as a curated spread: portrait and landscape frames of
 * different weights, never a grid of equal tiles. Captions stay out of the
 * way: they're the alt text, and appear on hover where there's a pointer.
 */
export function Gallery({
  heading,
  images,
  instagram,
}: {
  heading: string;
  images: { image: string; caption: string }[];
  instagram: string;
}) {
  return (
    <section id="work" aria-labelledby="work-title" className="bg-[var(--at-paper)] py-20 md:py-28">
      <div className={container}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="work-title" className={h2}>
            {heading}
          </h2>
          {instagram ? <TextLink href={instagram}>More on Instagram</TextLink> : null}
        </div>

        <ul className={`${styles.gallery} mt-10 md:mt-14`}>
          {images.map((item, index) => {
            const [c, r] = SPANS[index % SPANS.length];
            const wide = c >= 7;
            return (
              <li
                key={`${item.image}-${index}`}
                style={{ "--c": c, "--r": r } as React.CSSProperties}
                className={`${styles.zoom} overflow-hidden bg-[var(--at-clay)]`}
              >
                <Photo
                  src={item.image}
                  alt={item.caption}
                  sizes={wide ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 40vw, 50vw"}
                />
                {item.caption ? (
                  <p
                    aria-hidden
                    className={`${styles.galleryCaption} ${label} absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(26,15,16,0.72)] to-transparent px-4 pb-4 pt-10 text-white`}
                  >
                    {item.caption}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
