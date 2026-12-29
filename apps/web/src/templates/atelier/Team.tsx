import { Photo, SampleNote, TextLink, container, h2, label } from "./parts";
import styles from "./atelier.module.css";
import { capPhoneDensity } from "../media";

export type Stylist = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo: string;
  specialities: { name: string; swatch: string }[];
};

/**
 * The people, on the ink ground so studio portraits glow. Phones swipe
 * through a rail of portraits; wider screens show them side by side.
 */
export function Team({
  heading,
  intro,
  people,
  bookHref,
  sample,
}: {
  heading: string;
  intro: string;
  people: Stylist[];
  bookHref: string;
  sample: boolean;
}) {
  const columns = people.length % 3 === 0 && people.length <= 6 ? "lg:grid-cols-3" : "lg:grid-cols-4";
  return (
    <section
      id="team"
      aria-labelledby="team-title"
      className="bg-[var(--at-ink)] py-20 text-[var(--at-paper)] md:py-28"
    >
      <div className={container}>
        <div className="grid gap-5 md:grid-cols-12 md:items-end">
          <h2 id="team-title" className={`${h2} md:col-span-7`}>
            {heading}
          </h2>
          {intro ? <p className="max-w-[44ch] leading-relaxed opacity-80 md:col-span-5">{intro}</p> : null}
        </div>
        <SampleNote demo={sample}>Sample team and photos, shown for this demo.</SampleNote>

        <ul
          className={`${styles.teamRail} -mx-4 mt-10 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:mt-14 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-12 md:overflow-visible md:px-0 ${columns}`}
        >
          {people.map((person) => {
            const first = person.name.split(/\s+/)[0];
            return (
              <li key={person.id} className="w-[78vw] max-w-[340px] shrink-0 md:w-auto md:max-w-none">
                <div
                  className={`${styles.zoom} relative aspect-[3/4] overflow-hidden bg-[color-mix(in_srgb,var(--at-paper)_8%,transparent)]`}
                >
                  {person.photo ? (
                    <Photo
                      src={person.photo}
                      alt={`${person.name}, ${person.role}`}
                      sizes={capPhoneDensity("(min-width: 1024px) 25vw, (min-width: 768px) 45vw, 78vw")}
                      position="50% 25%"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="absolute inset-0 flex items-center justify-center font-[family-name:var(--at-heading)] text-[5rem] opacity-40"
                    >
                      {first.charAt(0)}
                    </span>
                  )}
                </div>
                <h3 className="mt-5 font-[family-name:var(--at-heading)] text-[1.75rem] leading-[1.05] [font-stretch:var(--at-heading-stretch)]">
                  {person.name}
                </h3>
                {person.role ? <p className={`${label} mt-2 text-[var(--at-brand-on-ink)]`}>{person.role}</p> : null}
                {person.bio ? <p className="mt-3 text-[0.9375rem] leading-relaxed opacity-80">{person.bio}</p> : null}
                {person.specialities.length ? (
                  <ul
                    aria-label={`${first}'s specialities`}
                    className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-[0.875rem] opacity-90"
                  >
                    {person.specialities.map((item) => (
                      <li key={item.name} className="flex items-center gap-2">
                        <span
                          aria-hidden
                          className="size-2 ring-1 ring-[color-mix(in_srgb,var(--at-paper)_40%,transparent)]"
                          style={{ backgroundColor: item.swatch }}
                        />
                        {item.name}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <TextLink href={bookHref} className="mt-3">
                  Book with {first}
                </TextLink>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
