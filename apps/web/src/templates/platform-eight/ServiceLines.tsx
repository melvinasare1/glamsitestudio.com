import { Arrow, Button, Marker, Photo, TextLink, container, externalProps, h2, quiet, type Line } from "./parts";
import { textOn } from "./lines";
import styles from "./platform.module.css";

export type ServiceLine = Line & {
  from: string;
  photo: { src: string; alt: string } | null;
  rows: { id: string; name: string; description: string; duration: string; price: string; bookHref: string | null }[];
};

/** The bend where a line changes direction: straight, 45 degrees, straight. */
function Bend({ line, kind, style }: { line: Line; kind: "enter" | "sweep" | "leave"; style: React.CSSProperties }) {
  const d = {
    // From the left, down into the bundle.
    enter: "M-1 6H22L40 24V47",
    // From the right, down into the bundle (phones).
    sweep: "M47 6H24L6 24V47",
    // Out of the bundle, off to the right.
    leave: "M6-1V22L24 40H47",
  }[kind];
  return (
    <svg viewBox="0 0 46 46" className={styles.bend} style={style}>
      <path d={d} fill="none" stroke={line.color} strokeWidth="12" strokeLinejoin="round" />
    </svg>
  );
}

/** Where line `index` runs inside the bundle. The first to leave is on the right, so lines never cross. */
const lane = (index: number, count: number) => ({ "--lane": count - 1 - index }) as React.CSSProperties;

/**
 * The services as a set of painted lines. On wide screens the index on the
 * left starts one line per category; they bend into a bundle, run down the
 * page together, and each peels off to the right at its own prices. Phones
 * keep the same bundle in the left margin, with the index above it.
 */
export function ServiceLines({
  heading,
  intro,
  lines,
  bookHref,
  bookLabel,
  askHref,
}: {
  heading: string;
  intro: string;
  lines: ServiceLine[];
  bookHref: string;
  bookLabel: string;
  askHref: string | null;
}) {
  const count = lines.length;
  const bundled = count > 1;
  const hasArrows = lines.some((line) => line.rows.some((row) => row.bookHref));
  return (
    <section id="services" aria-labelledby="services-title" className="overflow-x-clip bg-[var(--p8-enamel)] pb-16 pt-16 md:pb-24 md:pt-24">
      <div className={`${styles.lines} ${container}`} style={{ "--count": count } as React.CSSProperties}>
        <h2 id="services-title" className={h2}>
          {heading}
        </h2>

        <div className={bundled ? styles.index : ""}>
          {bundled ? (
            <nav aria-label="Service categories" className={styles.indexList}>
              <ul>
                {lines.map((line) => (
                  <li key={line.id}>
                    <a href={`#services-${line.id}`} className={styles.indexLink}>
                      <Marker line={line} />
                      <span className="line-clamp-2 min-w-0 text-[1.25rem] font-extrabold leading-[1.15]">{line.name}</span>
                      <span className={`ml-auto shrink-0 tabular-nums lg:ml-0 ${quiet}`}>{line.from}</span>
                      <span aria-hidden className={styles.indexBar} style={{ background: line.color }} />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          {bundled ? (
            <div aria-hidden className={styles.indexTrack}>
              {lines.map((line, index) => (
                <div key={line.id} className={styles.entry} style={{ ...lane(index, count), "--row": index, "--color": line.color } as React.CSSProperties}>
                  <span className={styles.entryRun} />
                  <Bend line={line} kind="enter" style={{}} />
                  <span className={styles.entryDrop} />
                </div>
              ))}
            </div>
          ) : null}
          <div className={styles.indexText}>
            {intro ? <p className="max-w-[36rem] text-[1.1875rem] leading-[1.5] lg:text-[1.4375rem]">{intro}</p> : null}
            {hasArrows ? <p className="mt-3 lg:mt-5">Tap the arrow beside a service to book it.</p> : null}
            {askHref ? (
              <p className="mt-1">
                <TextLink href={askHref}>Not sure what to book? Ask us</TextLink>
              </p>
            ) : null}
          </div>
        </div>

        {bundled ? (
          <div aria-hidden className={styles.sweep}>
            {lines.map((line, index) => (
              <div key={line.id} className={styles.sweepLine} style={{ ...lane(index, count), "--color": line.color } as React.CSSProperties}>
                <Bend line={line} kind="sweep" style={{}} />
                <span className={styles.sweepRun} />
                <span className={styles.sweepDrop} />
              </div>
            ))}
          </div>
        ) : null}

        {lines.map((line, index) => (
          <article key={line.id} id={`services-${line.id}`} aria-labelledby={`services-${line.id}-name`} className={styles.leg} data-bundled={bundled} data-photo={Boolean(line.photo)}>
            <div aria-hidden className={styles.legLines}>
              {lines.slice(index + 1).map((other, offset) => (
                <span key={other.id} className={styles.through} style={{ ...lane(index + 1 + offset, count), background: other.color }} />
              ))}
              <div className={styles.leaving} style={{ ...lane(index, count), "--color": line.color } as React.CSSProperties}>
                <span className={styles.leaveDrop} />
                <Bend line={line} kind="leave" style={{}} />
                <span className={styles.leaveRun} />
              </div>
            </div>

            <h3 id={`services-${line.id}-name`} className={`${styles.legHead} flex items-center gap-4`}>
              <Marker line={line} className={styles.markerLarge} />
              <span className={`${styles.sign} ${styles.h3}`}>{line.name}</span>
            </h3>
            {line.photo ? (
              <div className={styles.legPhoto}>
                <Photo src={line.photo.src} alt={line.photo.alt} sizes="(min-width: 1024px) 30vw, 80vw" />
              </div>
            ) : null}
            <ul className={styles.legRows}>
              {line.rows.map((row) => (
                <li key={row.id} className={styles.row}>
                  <p className="text-[1.1875rem] font-extrabold leading-snug md:text-[1.3125rem]">{row.name}</p>
                  <p className={styles.price}>{row.price}</p>
                  <p className={`${styles.detail} ${quiet}`}>
                    <span className="sr-only">Takes </span>
                    {row.duration}
                    {row.description ? <>. {row.description}</> : null}
                  </p>
                  {row.bookHref ? (
                    <a
                      href={row.bookHref}
                      {...externalProps(row.bookHref)}
                      aria-label={`Book ${row.name}`}
                      className={styles.go}
                      style={{ background: line.color, color: textOn(line.color) }}
                    >
                      <Arrow />
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </article>
        ))}

        <div className="mt-12 lg:mt-16">
          <Button href={bookHref}>{bookLabel}</Button>
        </div>
      </div>
    </section>
  );
}
