import { DepartmentHead, Photo, SampleNote, container, quiet, type Department } from "./parts";
import styles from "./ca.module.css";

export type Person = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo: string;
  specialities: string[];
};

/**
 * The team as the issue's contributors page: a portrait, the name in
 * headline ink, the role in the spot colour, a short bio and what to book
 * them for. Portraits alternate between two crops so the row has rhythm.
 */
export function Contributors({
  department,
  heading,
  intro,
  people,
  demo,
}: {
  department: Department;
  heading: string;
  intro: string;
  people: Person[];
  demo: boolean;
}) {
  const columns = people.length >= 4 ? "lg:grid-cols-4" : people.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <section id={department.id} aria-labelledby="team-title" className="py-16 md:py-28">
      <div className={container}>
        <DepartmentHead department={department.department} number={department.number} title={heading} titleId="team-title">
          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            {intro ? <p className={`${styles.text} max-w-[56ch] text-[1.1875rem] italic leading-[1.5] md:text-[1.3125rem]`}>{intro}</p> : null}
            <SampleNote demo={demo}>Sample team: fictional people, stock photos</SampleNote>
          </div>
        </DepartmentHead>

        <ul className={`mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-14 ${columns}`}>
          {people.map((person, index) => (
            <li key={person.id} className={index % 2 && people.length > 1 ? "lg:mt-16" : ""}>
              {person.photo ? (
                <div className={`${styles.frame} ${index % 2 ? "aspect-[4/5]" : "aspect-[3/4]"}`}>
                  <Photo src={person.photo} alt={`${person.name}, ${person.role || "stylist"}`} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw" position="50% 25%" />
                </div>
              ) : null}
              <h3 className={`${styles.display} ${styles.upper} ${person.photo ? "mt-4" : ""} text-[2rem] !font-extrabold`}>{person.name}</h3>
              {person.role ? (
                <p className={`${styles.kicker} mt-2 flex items-center gap-2`}>
                  <span aria-hidden className="size-2.5 shrink-0 bg-[var(--ca-spot)]" />
                  {person.role}
                </p>
              ) : null}
              {person.bio ? <p className={`${styles.text} mt-3 text-[1.0625rem] leading-[1.55]`}>{person.bio}</p> : null}
              {person.specialities.length ? (
                <p className={`${styles.text} mt-3 text-[1rem] italic ${quiet}`}>
                  <span className={`${styles.kicker} not-italic !text-[0.8125rem]`}>Book for</span> {person.specialities.join(", ")}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
