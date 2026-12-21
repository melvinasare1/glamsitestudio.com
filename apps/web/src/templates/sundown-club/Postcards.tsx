import { Kicker, Photo, TextLink, container, h2 } from "./parts";
import styles from "./sundown.module.css";

const TILTS = ["-1.6deg", "1.2deg", "-0.6deg", "1.8deg", "-1.2deg", "0.8deg"];

/**
 * The studio's work as a rack of postcards: white-bordered prints, each
 * tipped a little, with the caption written along the bottom margin. On
 * phones the rack is a sideways swipe (a scrollable list, so it works with a
 * keyboard and screen reader too); from md up it hangs as a loose grid and a
 * card straightens when you point at it.
 */
export function Postcards({ heading, items, instagram }: { heading: string; items: { image: string; caption: string }[]; instagram: string }) {
  const cards = items.slice(0, 12);
  return (
    <section id="work" aria-labelledby="work-title" className="overflow-hidden py-20 md:py-28">
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <Kicker className="bg-[var(--sc-persimmon)] text-[var(--sc-on-persimmon)]">Our work</Kicker>
            <h2 id="work-title" className={`${h2} mt-5`}>
              {heading}
            </h2>
          </div>
          {instagram ? <TextLink href={instagram}>More on Instagram</TextLink> : null}
        </div>
      </div>

      <div className={`${container} mt-10 md:mt-14`}>
        <ul
          tabIndex={0}
          aria-label={`${heading}: swipe or scroll sideways for more`}
          className={`${styles.rack} -mx-5 flex gap-5 overflow-x-auto px-5 pb-8 pt-3 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-12 md:overflow-visible md:px-0 lg:grid-cols-4`}
        >
          {cards.map((card, index) => (
            <li key={`${card.image}-${index}`} className="w-[74vw] max-w-[20rem] shrink-0 md:w-auto md:max-w-none">
              <div className={styles.postcard} style={{ "--tilt": TILTS[index % TILTS.length] } as React.CSSProperties}>
                <div className={`relative overflow-hidden bg-[var(--sc-pool)] ${index % 3 === 1 ? "aspect-square" : "aspect-[4/5]"}`}>
                  <Photo src={card.image} alt={card.caption || `Nail work, photo ${index + 1}`} sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 74vw" />
                </div>
                <p className="flex min-h-[3.25rem] items-center py-2.5 text-[0.9375rem] font-medium leading-snug" aria-hidden>
                  {card.caption}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
