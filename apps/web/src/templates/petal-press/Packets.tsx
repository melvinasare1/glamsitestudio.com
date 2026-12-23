import { Bloom } from "./Print";
import { PLANTING, inkStyle, longestWord, type Inking } from "./look";
import { Button, Photo, TextLink, container, h2 } from "./parts";
import styles from "./petal.module.css";

export type Packet = {
  id: string;
  name: string;
  /** "5 services from $15" */
  summary: string;
  photo: { src: string; alt: string } | null;
  rows: { id: string; name: string; description: string; duration: string; price: string }[];
};

/**
 * The price list as a drawer of seed packets. Each category is one packet
 * laid open: the printed front with its flower and name, and the back with
 * every service, how long it takes and what it costs. Nothing is hidden, and
 * fronts swap sides down the page on wide screens.
 */
export function Packets({
  heading,
  intro,
  packets,
  inks,
  bookHref,
  bookLabel,
  askHref,
}: {
  heading: string;
  intro: string;
  packets: Packet[];
  inks: Inking[];
  bookHref: string;
  bookLabel: string;
  askHref: string | null;
}) {
  return (
    <section id="menu" aria-labelledby="menu-title" className="py-20 md:py-28">
      <div className={container}>
        <div className="grid gap-x-14 gap-y-6 lg:grid-cols-12 lg:items-end">
          <h2 id="menu-title" className={`${h2} lg:col-span-7`}>
            {heading}
          </h2>
          {intro ? <p className="max-w-[36rem] text-[1.125rem] leading-[1.6] lg:col-span-5">{intro}</p> : null}
        </div>
        {packets.length > 1 ? (
          <nav aria-label="Service categories" className="mt-6">
            <ul className="flex flex-wrap gap-x-6">
              {packets.map((packet) => (
                <li key={packet.id}>
                  <TextLink href={`#menu-${packet.id}`}>{packet.name}</TextLink>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <div className="mt-10 grid gap-10 md:gap-14">
          {packets.map((packet, index) => (
            <article key={packet.id} id={`menu-${packet.id}`} aria-labelledby={`menu-${packet.id}-title`} className={styles.packet}>
              <header className={`${styles.ground} ${styles.packetFront}`} style={inkStyle(inks[index % inks.length])}>
                <div className={styles.packetLabel}>
                  <h3 id={`menu-${packet.id}-title`} className={`${styles.block} ${styles.packetName}`} style={{ "--longest": longestWord(packet.name) } as React.CSSProperties}>
                    {packet.name}
                  </h3>
                  <p className="mt-1.5 font-semibold">{packet.summary}</p>
                </div>
                <Bloom name={PLANTING[index % PLANTING.length]} form="plant" className={styles.packetPlant} />
              </header>
              <div className={styles.packetBack}>
                <ul className="min-w-0 flex-1">
                  {packet.rows.map((row) => (
                    <li key={row.id} className={`${styles.row} py-4`}>
                      <h4 className="text-[1.1875rem] font-bold leading-snug">{row.name}</h4>
                      <p className={`${styles.block} ${styles.price}`} data-long={row.price.length > 12}>{row.price}</p>
                      <p className={`${styles.rowNote} text-[1rem] leading-[1.5]`}>
                        <span className="font-semibold">{row.duration}</span>
                        {row.description ? `. ${row.description}` : null}
                      </p>
                    </li>
                  ))}
                </ul>
                {packet.photo ? (
                  <div className={styles.packetPhoto}>
                    <Photo src={packet.photo.src} alt={packet.photo.alt} sizes="(min-width: 1280px) 272px, 1px" />
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3">
          <Button href={bookHref}>{bookLabel}</Button>
          {askHref ? <TextLink href={askHref}>Not sure what to book? Ask us</TextLink> : null}
        </div>
      </div>
    </section>
  );
}
