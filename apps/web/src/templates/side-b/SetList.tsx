import { Selector } from "./Selector";
import { Button, Photo, TextLink, container, h2, quiet } from "./parts";
import styles from "./sideb.module.css";

export type ServiceSet = {
  id: string;
  name: string;
  photo: { src: string; alt: string } | null;
  rows: { id: string; name: string; description: string; duration: string; price: string }[];
};

/**
 * Services as the night's set list, on cream paper. Each category is a set:
 * its name set wide, its first service as the opener in larger type, and the
 * rest following at an even beat with the price always in the same place.
 */
export function SetList({
  heading,
  intro,
  sets,
  bookHref,
  bookLabel,
  askHref,
}: {
  heading: string;
  intro: string;
  sets: ServiceSet[];
  bookHref: string;
  bookLabel: string;
  askHref: string | null;
}) {
  const many = sets.length > 1;
  return (
    <section id="services" aria-labelledby="services-title" className={`${styles.paper} pt-20 md:pt-32`}>
      <div className={container}>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="services-title" className={`${h2} lg:col-span-7`}>
            {heading}
          </h2>
          {intro ? <p className={`max-w-[34rem] text-[1.125rem] leading-[1.6] lg:col-span-5 ${quiet}`}>{intro}</p> : null}
        </div>
      </div>

      <div className={`${container} mt-12 pb-20 md:mt-20 md:pb-32 ${many ? "lg:grid lg:grid-cols-12 lg:gap-x-12" : ""}`}>
        {many ? (
          <div className={styles.selectorRail}>
            <Selector stops={sets.map((set) => ({ id: set.id, name: set.name }))} />
          </div>
        ) : null}

        <div className={many ? "lg:col-span-8" : "max-w-[56rem]"}>
          {sets.map((set) => (
            <article key={set.id} id={set.id} aria-labelledby={`${set.id}-title`} className={styles.set}>
              <header className="flex items-end justify-between gap-6">
                <h3 id={`${set.id}-title`} className={`${styles.display} ${styles.setName}`}>
                  {set.name}
                </h3>
                {set.photo ? (
                  <div className={styles.setPhoto}>
                    <Photo src={set.photo.src} alt={set.photo.alt} sizes="(min-width: 768px) 200px, 112px" />
                  </div>
                ) : null}
              </header>
              <ul className="mt-6 md:mt-8">
                {set.rows.map((row) => (
                  <li key={row.id} className={styles.track}>
                    <h4 className={styles.trackName}>{row.name}</h4>
                    <p className={styles.trackPrice}>{row.price}</p>
                    <p className={`${styles.trackNote} ${quiet}`}>
                      {row.duration}
                      {row.description ? <span className="mt-0.5 block">{row.description}</span> : null}
                    </p>
                  </li>
                ))}
              </ul>
            </article>
          ))}
          <div className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button href={bookHref}>{bookLabel}</Button>
            {askHref ? <TextLink href={askHref}>Not sure what to book? Ask us</TextLink> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
