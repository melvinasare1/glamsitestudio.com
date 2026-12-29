import { Photo, SampleNote, TextLink, container, h2, initials, quiet } from "./parts";
import type { Pigment } from "./pigment";
import styles from "./study.module.css";

export type Person = { id: string; name: string; role: string; bio: string; photo: string; specialities: string[]; bookHref: string | null };

/**
 * The people, one per line. Each has a swatch-ring tag: their portrait, or,
 * without a photo, their initials beside their own mix of two pigments.
 */
export function Team({ heading, intro, people, pigments, sample }: { heading: string; intro: string; people: Person[]; pigments: Pigment[]; sample: boolean }) {
  return (
    <section id="team" aria-labelledby="team-title" className="py-20 lg:py-32">
      <div className={container}>
        <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <h2 id="team-title" className={`${h2} lg:col-span-7`}>
            {heading}
          </h2>
          {intro ? <p className={`max-w-[44ch] text-[1.125rem] leading-[1.55] lg:col-span-5 ${quiet}`}>{intro}</p> : null}
        </div>
        <SampleNote demo={sample} className="mt-4">Sample team and photos, shown for this demo.</SampleNote>

        <ul className="mt-10 lg:mt-16">
          {people.map((person, index) => {
            const one = pigments[index % pigments.length];
            const two = pigments[(index + 1) % pigments.length];
            return (
              <li key={person.id} className={`${styles.row} grid grid-cols-[5.5rem_1fr] gap-x-5 gap-y-4 py-8 sm:gap-x-8 lg:grid-cols-12 lg:gap-x-10 lg:py-10`}>
                <div className="lg:col-span-2">
                  <div className={`${styles.tag} w-[5.5rem] lg:w-[8.5rem]`} style={{ background: person.photo ? undefined : one.color }}>
                    {person.photo ? (
                      <Photo src={person.photo} alt={person.name} sizes="140px" />
                    ) : (
                      <>
                        <span aria-hidden className={`${styles.blend} absolute inset-x-0 bottom-0 h-[42%]`} style={{ background: two.color }} />
                        <span aria-hidden style={{ color: one.text }} className={`${styles.display} absolute inset-x-0 top-[34%] text-center text-[1.375rem] lg:top-[32%] lg:text-[2rem]`}>
                          {initials(person.name)}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="self-center lg:col-span-4">
                  <h3 className={`${styles.display} text-[1.75rem] lg:text-[2.5rem]`}>{person.name}</h3>
                  {person.role ? <p className="mt-1.5 text-[1.0625rem] font-medium">{person.role}</p> : null}
                </div>
                <div className="col-span-2 self-center lg:col-span-6">
                  {person.bio ? <p className={`max-w-[56ch] text-[1.0625rem] leading-[1.6] ${quiet}`}>{person.bio}</p> : null}
                  {person.specialities.length ? (
                    <p className="mt-3 max-w-[56ch] text-[1rem] leading-normal">
                      <span className="font-semibold">Ask for: </span>
                      {person.specialities.join(", ")}
                    </p>
                  ) : null}
                  {person.bookHref ? (
                    <TextLink href={person.bookHref} className="mt-1">
                      Book with {person.name.trim().split(/\s+/)[0]}
                    </TextLink>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
