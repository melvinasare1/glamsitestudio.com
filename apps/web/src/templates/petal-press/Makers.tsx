import { Bloom } from "./Print";
import { PLANTING, inkStyle, type Inking } from "./look";
import { Photo, SampleNote, container, h2, initials } from "./parts";
import styles from "./petal.module.css";

export type Maker = { id: string; name: string; role: string; bio: string; photo: string; specialities: string[] };

/**
 * The team. Someone without a photo gets their own printing block instead: a
 * flower with their initials at its heart.
 */
export function Makers({ heading, intro, people, inks, sample }: { heading: string; intro: string; people: Maker[]; inks: Inking[]; sample: boolean }) {
  return (
    <section id="team" aria-labelledby="team-title" className="pb-20 pt-4 md:pb-28">
      <div className={container}>
        <h2 id="team-title" className={h2}>
          {heading}
        </h2>
        {intro ? <p className="mt-5 max-w-[38rem] text-[1.125rem] leading-[1.6]">{intro}</p> : null}
        <SampleNote show={sample} className="mt-4">Sample team and photos, shown for this demo.</SampleNote>
        <ul className={`mt-10 grid gap-x-8 gap-y-12 md:mt-14 ${people.length > 1 ? "sm:grid-cols-2" : "max-w-[26rem]"} ${people.length > 2 ? "lg:grid-cols-3" : ""}`}>
          {people.map((person, index) => {
            const inking = inks[(index + 3) % inks.length];
            return (
              <li key={person.id} className="grid grid-cols-[7rem_1fr] gap-x-5 sm:block">
                <div className={`${styles.ground} relative aspect-square overflow-hidden`} style={inkStyle(inking)}>
                  {person.photo ? (
                    <Photo src={person.photo} alt={person.name} sizes="(min-width: 1024px) 400px, (min-width: 640px) 46vw, 7rem" />
                  ) : (
                    <>
                      <Bloom name={PLANTING[(index + 1) % 3]} plain className="absolute inset-[4%] h-[92%] w-[92%]" />
                      <span aria-hidden className={`${styles.block} ${styles.monogram}`}>
                        {initials(person.name)}
                      </span>
                    </>
                  )}
                </div>
                <div className="sm:mt-5">
                  <h3 className={`${styles.block} text-[clamp(1.75rem,1.5rem+0.9vw,2.375rem)]`}>{person.name}</h3>
                  {person.role ? <p className="mt-1 font-semibold">{person.role}</p> : null}
                </div>
                <div className="col-span-2 mt-3 text-[1.0625rem] leading-[1.6]">
                  {person.bio ? <p>{person.bio}</p> : null}
                  {person.specialities.length ? <p className="mt-2 text-[1rem]">Book for: {person.specialities.join(", ")}</p> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
