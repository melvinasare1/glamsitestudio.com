import { Marker, Photo, SampleNote, container, h2, quiet, type Line } from "./parts";
import styles from "./platform.module.css";

export type Person = { id: string; name: string; role: string; bio: string; photo: string; lines: Line[] };

/** The team, each with the lines they work, using the same markers as the prices. */
export function Team({ heading, intro, people, sample }: { heading: string; intro: string; people: Person[]; sample: boolean }) {
  return (
    <section id="team" aria-labelledby="team-title" className="bg-[var(--p8-enamel)] py-16 md:py-24">
      <div className={container}>
        <div className="grid gap-x-12 gap-y-5 lg:grid-cols-12 lg:items-end">
          <h2 id="team-title" className={`${h2} lg:col-span-7`}>
            {heading}
          </h2>
          {intro ? <p className="max-w-[32rem] text-[1.125rem] leading-[1.55] lg:col-span-5">{intro}</p> : null}
        </div>
        <SampleNote demo={sample} className="mt-4">Sample team and photos, shown for this demo.</SampleNote>
        <ul className="mt-10 border-t-4 border-[var(--p8-ink)] md:mt-14">
          {people.map((person) => (
            <li key={person.id} className={styles.person}>
              <div className="flex items-center gap-5 lg:col-span-5">
                {person.photo ? (
                  <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden md:w-32">
                    <Photo src={person.photo} alt={person.name} sizes="128px" />
                  </div>
                ) : null}
                <div className="min-w-0">
                  <h3 className={`${styles.sign} ${styles.h3}`}>{person.name}</h3>
                  {person.role ? <p className={`mt-1 text-[1.0625rem] ${quiet}`}>{person.role}</p> : null}
                </div>
              </div>
              {person.bio ? <p className="max-w-[40ch] leading-[1.6] lg:col-span-4">{person.bio}</p> : null}
              {person.lines.length ? (
                <ul aria-label={`${person.name} works on`} className="grid content-start gap-2 lg:col-span-3 lg:col-start-10">
                  {person.lines.map((line) => (
                    <li key={line.id}>
                      <a href={`#services-${line.id}`} className={styles.personLine}>
                        <Marker line={line} />
                        {line.name}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
