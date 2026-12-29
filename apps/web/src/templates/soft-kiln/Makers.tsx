import { Mark, Photo, SampleNote, container, initials, quiet } from "./parts";
import styles from "./kiln.module.css";

export type Person = { id: string; name: string; role: string; bio: string; photo: string; specialities: string[] };

/**
 * The team, each with a maker's mark: their initials pressed into the clay
 * with their own stamp. A portrait takes the stamp's place when there is one.
 */
export function Makers({ heading, intro, people, sample }: { heading: string; intro: string; people: Person[]; sample: boolean }) {
  return (
    <section id="team" aria-labelledby="team-title" className={`${styles.clay} py-20 md:py-28 lg:py-32`}>
      <div className={container}>
        <div className="grid gap-x-14 gap-y-5 lg:grid-cols-12">
          <h2 id="team-title" className={`${styles.display} ${styles.h2} lg:col-span-7`}>
            {heading}
          </h2>
          {intro ? <p className="max-w-[34rem] self-end text-[1.125rem] leading-relaxed lg:col-span-5">{intro}</p> : null}
        </div>
        <SampleNote demo={sample} className="mt-4">Sample team and photos, shown for this demo.</SampleNote>
        <ul className="mt-12 grid gap-x-14 gap-y-12 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {people.map((person, index) => (
            <li key={person.id} className="grid grid-cols-[auto_1fr] items-start gap-x-6 md:block">
              {person.photo ? (
                <div className={`${styles.piece} relative size-[6.5rem] overflow-hidden md:size-[11rem]`}>
                  <Photo src={person.photo} alt={person.name} sizes="11rem" />
                </div>
              ) : (
                <Mark letters={initials(person.name)} shape={index} className={styles.markLarge} />
              )}
              <div className="md:mt-7">
                <h3 className={`${styles.display} text-[1.75rem] leading-tight`}>{person.name}</h3>
                {person.role ? <p className="mt-1 font-semibold">{person.role}</p> : null}
                {person.bio ? <p className={`mt-3 max-w-[26rem] leading-relaxed ${quiet}`}>{person.bio}</p> : null}
                {person.specialities.length ? (
                  <>
                    <p className="mt-4 font-semibold">Book for</p>
                    <ul className="leading-relaxed">
                      {person.specialities.map((name) => (
                        <li key={name}>{name}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
