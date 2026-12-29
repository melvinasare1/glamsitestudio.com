import { Photo, SampleNote, container, h2, initials, quiet } from "./parts";
import styles from "./freshpair.module.css";

export type Person = { id: string; name: string; role: string; bio: string; photo: string; does: string[] };

/** The team. Each person gets a heel-counter shape in one of the page's panels: their photo, or their initials stitched on. */
export function Team({ heading, intro, people, sample }: { heading: string; intro: string; people: Person[]; sample: boolean }) {
  return (
    <section id="team" aria-labelledby="team-title" className="py-20 md:py-28">
      <div className={container}>
        <h2 id="team-title" className={`${h2} max-w-[16ch]`}>
          {heading}
        </h2>
        {intro ? <p className={`mt-5 max-w-[50ch] text-[1.125rem] leading-relaxed ${quiet}`}>{intro}</p> : null}
        <SampleNote show={sample} className="mt-4">Sample team and photos, shown for this demo.</SampleNote>
        <ul className={`${styles.team} mt-12 md:mt-16`} data-count={Math.min(people.length, 4)}>
          {people.map((person) => (
            <li key={person.id}>
              <div className={styles.counter}>
                {person.photo ? (
                  <Photo src={person.photo} alt={person.name} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 40vw" />
                ) : (
                  <span aria-hidden className={styles.mold}>
                    {initials(person.name)}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <h3 className={`${styles.mold} text-[1.25rem] leading-tight md:text-[1.375rem]`}>{person.name}</h3>
                {person.role ? <p className="mt-1.5 font-semibold">{person.role}</p> : null}
                {person.bio ? <p className={`mt-2.5 max-w-[42ch] leading-relaxed ${quiet}`}>{person.bio}</p> : null}
                {person.does.length ? <p className="mt-2.5 max-w-[42ch] leading-relaxed">Book for {person.does.join(", ")}.</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
