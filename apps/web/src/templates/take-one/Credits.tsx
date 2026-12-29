import { Photo, SampleNote, Slug, h2, quiet } from "./parts";
import styles from "./takeone.module.css";

export type Person = { id: string; name: string; role: string; bio: string; photo: string; specialities: string[] };

/**
 * The team as opening credits: roles set right, names set left, meeting on a
 * line down the middle of the screen. A person's photo sits under their role;
 * without one the credit stands on its own, with no empty placeholder.
 */
export function Credits({ heading, intro, people, sample }: { heading: string; intro: string; people: Person[]; sample: boolean }) {
  return (
    <section id="team" aria-labelledby="team-title" className={`${styles.room} py-20 md:py-28`}>
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="text-center">
          <Slug>Opening credits</Slug>
          <h2 id="team-title" className={`${h2} ${styles.fromCenter} mt-4`}>
            {heading}
          </h2>
          {intro ? <p className={`mx-auto mt-5 max-w-[34rem] text-[1.125rem] leading-[1.6] ${quiet}`}>{intro}</p> : null}
          <SampleNote demo={sample} className="mt-4">Sample team and photos, shown for this demo.</SampleNote>
        </div>

        <ul className="mt-14 grid gap-14 md:mt-20 md:gap-16">
          {people.map((person) => (
            <li key={person.id} className="grid gap-x-10 gap-y-2 text-center md:grid-cols-[2fr_3fr] md:text-left">
              <div className="md:pt-3 md:text-right">
                {person.role ? <p className="text-[1.0625rem] font-medium">{person.role}</p> : null}
                {person.photo ? (
                  <div className="relative mx-auto mb-3 mt-4 aspect-[4/5] w-40 overflow-hidden md:mb-0 md:mr-0">
                    <Photo src={person.photo} alt={person.name} sizes="160px" />
                  </div>
                ) : null}
              </div>
              <div>
                <h3 className={`${styles.title} ${styles.credit}`}>{person.name}</h3>
                {person.bio ? <p className={`mx-auto mt-3 max-w-[32rem] text-[1.0625rem] leading-[1.65] md:mx-0 ${quiet}`}>{person.bio}</p> : null}
                {person.specialities.length ? <p className="mx-auto mt-3 max-w-[32rem] text-[1rem] md:mx-0">Book for: {person.specialities.join(", ")}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
