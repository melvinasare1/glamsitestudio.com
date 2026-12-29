import { Photo, SampleNote, TextLink, container, h2, quiet } from "./parts";
import styles from "./lido.module.css";

export type Person = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo: string;
  specialities: string[];
};

/**
 * The stylists: natural portraits, unframed, in an even row with the words
 * underneath. Phones swipe through them sideways, the next one peeking in.
 */
export function Team({ heading, intro, people, bookHref, sample }: { heading: string; intro: string; people: Person[]; bookHref: string; sample: boolean }) {
  return (
    <section id="team" aria-labelledby="team-title" className="pb-20 md:pb-32">
      <div className={`${container} grid gap-5 border-t border-[color-mix(in_srgb,var(--lido-ink)_14%,transparent)] pt-20 md:grid-cols-12 md:items-end md:gap-x-10 md:pt-28`}>
        <h2 id="team-title" className={`${h2} md:col-span-7`}>
          {heading}
        </h2>
        {intro ? <p className={`max-w-[42ch] text-[1.0625rem] leading-relaxed md:col-span-5 ${quiet}`}>{intro}</p> : null}
        <SampleNote demo={sample} className="md:col-span-12">Sample team and photos, shown for this demo.</SampleNote>
      </div>

      <ul
        aria-label={heading}
        className={`${styles.rail} mx-auto mt-12 flex max-w-[1360px] gap-5 overflow-x-auto px-5 pb-2 sm:px-8 md:mt-16 lg:grid lg:grid-cols-4 lg:gap-8 lg:overflow-visible lg:px-12 lg:pb-0`}
      >
        {people.map((person) => (
          <li key={person.id} className="w-[76%] max-w-[20rem] shrink-0 snap-start scroll-ml-5 sm:w-[42%] sm:scroll-ml-8 lg:w-auto lg:max-w-none">
            <div className={`${styles.portrait} relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[var(--lido-peach)]`}>
              {person.photo ? <Photo src={person.photo} alt={`${person.name}, ${person.role}`} sizes="(min-width: 1024px) 22vw, 76vw" /> : null}
            </div>
            <h3 className={`${styles.serif} mt-5 text-[1.625rem]`}>{person.name}</h3>
            {person.role ? <p className="mt-1 text-[0.9688rem] font-semibold">{person.role}</p> : null}
            {person.bio ? <p className={`mt-3 text-[1rem] leading-[1.65] ${quiet}`}>{person.bio}</p> : null}
            {person.specialities.length ? (
              <p className="mt-3 text-[0.9375rem] leading-snug">
                <span className={quiet}>Ask for </span>
                {person.specialities.join(", ")}
              </p>
            ) : null}
            <TextLink href={bookHref} className="mt-1">
              Book with {person.name.split(" ")[0]}
            </TextLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
