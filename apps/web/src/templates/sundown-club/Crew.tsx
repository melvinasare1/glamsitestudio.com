import { Button, Kicker, Photo, SampleNote, container, h2, quiet } from "./parts";
import { initials } from "./parts";
import styles from "./sundown.module.css";

export type Person = { id: string; name: string; role: string; bio: string; photo: string; specialities: string[] };

const RINGS = ["bg-[var(--sc-sun)] text-[var(--sc-on-sun)]", "bg-[var(--sc-persimmon)] text-[var(--sc-on-persimmon)]", "bg-[var(--sc-pool)] text-[var(--sc-on-pool)]"];

/**
 * The crew, like name badges on the pool deck: a round portrait (or the
 * person's initials on a sun, persimmon or pool disc when there's no photo),
 * then name, role, a short bio and the services they're known for.
 */
export function Crew({ heading, intro, people, bookHref, sample }: { heading: string; intro: string; people: Person[]; bookHref: string; sample: boolean }) {
  return (
    <section id="team" aria-labelledby="team-title" className="border-t-2 border-[var(--sc-navy)] py-20 md:py-28">
      <div className={container}>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          <div className="lg:col-span-7">
            <Kicker className="bg-[var(--sc-sun)] text-[var(--sc-on-sun)]">The team</Kicker>
            <h2 id="team-title" className={`${h2} mt-5`}>
              {heading}
            </h2>
          </div>
          {intro ? <p className={`text-[1.125rem] leading-[1.6] lg:col-span-5 ${quiet}`}>{intro}</p> : null}
        </div>
        <SampleNote demo={sample} className="mt-4">Sample team and photos, shown for this demo.</SampleNote>

        <ul className={`mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 md:mt-16 ${people.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {people.map((person, index) => (
            <li key={person.id} className="flex flex-col">
              <div className={`relative size-36 shrink-0 overflow-hidden rounded-full border-2 border-[var(--sc-navy)] sm:size-40 ${RINGS[index % RINGS.length]}`}>
                {person.photo ? (
                  <Photo src={person.photo} alt={person.name} sizes="160px" />
                ) : (
                  <span aria-hidden className={`${styles.sign} absolute inset-0 flex items-center justify-center text-[2.75rem]`}>
                    {initials(person.name)}
                  </span>
                )}
              </div>
              <h3 className={`${styles.sign} mt-6 text-[1.75rem]`}>{person.name}</h3>
              {person.role ? <p className="mt-1 text-[1rem] font-semibold">{person.role}</p> : null}
              {person.bio ? <p className={`mt-3 max-w-[34ch] text-[1.0625rem] leading-[1.6] ${quiet}`}>{person.bio}</p> : null}
              {person.specialities.length ? (
                <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${person.name} is known for`}>
                  {person.specialities.map((name) => (
                    <li key={name} className="rounded-full border-2 border-[var(--sc-navy)] px-3 py-1 text-[0.875rem] font-semibold">
                      {name}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>

        <div className="mt-14">
          <Button href={bookHref}>Book with the crew</Button>
        </div>
      </div>
    </section>
  );
}
