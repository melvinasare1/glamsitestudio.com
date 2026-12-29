import { Photo, SampleNote, container, h2, quiet, rule } from "./parts";
import styles from "./sideb.module.css";

export type Person = { id: string; name: string; role: string; bio: string; photo: string; specialities: string[] };

/**
 * The team as the names on the bill. The name carries each entry, so a salon
 * with no portraits looks finished; a photo, when there is one, sits beside
 * it.
 */
export function Lineup({ heading, intro, people, sample }: { heading: string; intro: string; people: Person[]; sample: boolean }) {
  return (
    <section id="team" aria-labelledby="team-title" className={`${styles.room} pb-20 pt-4 md:pb-32`}>
      <div className={container}>
        <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          <h2 id="team-title" className={`${h2} lg:col-span-7`}>
            {heading}
          </h2>
          {intro ? <p className={`max-w-[34rem] text-[1.125rem] leading-[1.6] lg:col-span-5 ${quiet}`}>{intro}</p> : null}
        </div>
        <SampleNote show={sample} className="mt-4">Sample team and photos, shown for this demo.</SampleNote>
        <ul className={`mt-10 border-t md:mt-16 ${rule}`}>
          {people.map((person, index) => (
            <li key={person.id} className={`grid gap-x-12 gap-y-4 border-b py-8 md:py-10 lg:grid-cols-12 lg:items-center ${rule}`}>
              <div className="flex items-center gap-5 lg:col-span-7">
                {person.photo ? (
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-[0.375rem] md:h-36 md:w-28">
                    <Photo src={person.photo} alt={person.name} sizes="112px" />
                  </div>
                ) : null}
                <h3 className={`${styles.display} ${styles.billing}`} data-beat={index % 2 ? "short" : "long"}>
                  {person.name}
                </h3>
              </div>
              <div className="lg:col-span-5">
                {person.role ? <p className="text-[1.125rem] font-semibold">{person.role}</p> : null}
                {person.bio ? <p className={`mt-1.5 max-w-[34rem] text-[1.0625rem] leading-[1.6] ${quiet}`}>{person.bio}</p> : null}
                {person.specialities.length ? (
                  <p className="mt-2 text-[1rem]">
                    <span className="font-semibold">Ask for: </span>
                    {person.specialities.join(", ")}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
