import { Photo, TextLink, container, h2, quiet } from "./parts";
import styles from "./sideb.module.css";

/**
 * The work, shot like a performance: portraits at uneven sizes with a lot of
 * dark around them. Where the browser can tie an animation to scrolling, each
 * photo starts a little dim and comes up to full light as it reaches the
 * middle of the screen; everywhere else it is simply lit.
 */
export function Sessions({ heading, items, instagram }: { heading: string; items: { image: string; caption: string }[]; instagram: string }) {
  const shown = items.slice(0, 9);
  return (
    <section id="work" aria-labelledby="work-title" className={`${styles.dark} py-20 md:py-32`}>
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="work-title" className={`${h2} max-w-[14ch]`}>
            {heading}
          </h2>
          {instagram ? <TextLink href={instagram}>More on Instagram</TextLink> : null}
        </div>
        <ul className={`${styles.sessions} mt-12 md:mt-20`}>
          {shown.map((item, index) => (
            <li key={`${item.image}-${index}`}>
              <figure>
                <div className={styles.shot}>
                  <Photo
                    src={item.image}
                    alt={item.caption || `Our work, photo ${index + 1}`}
                    sizes={index % 3 === 0 ? "(min-width: 1024px) 45vw, 92vw" : "(min-width: 1024px) 32vw, 46vw"}
                  />
                </div>
                {item.caption ? (
                  <figcaption aria-hidden className={`mt-3 text-[0.9375rem] leading-snug md:text-[1rem] ${quiet}`}>
                    {item.caption}
                  </figcaption>
                ) : null}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
