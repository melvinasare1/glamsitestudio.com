import Image from "next/image";
import type { StaffMember } from "@glamsite/shared/types";
import { capPhoneDensity } from "../media";
import { SampleNote, h2, h3, muted, room } from "./parts";
import styles from "./salon.module.css";

/** The front room: the story beside a photo that fills its own room, with key facts as smaller rooms below. */
export function About({
  heading,
  body,
  image,
  facts,
  pricesHref,
  sample,
}: {
  heading: string;
  body: string;
  image: string;
  facts: { value: string; label: string }[];
  pricesHref: string | null;
  sample: boolean;
}) {
  const words = (
    <>
      {body ? <p className="max-w-[56ch] whitespace-pre-line text-[1.125rem] leading-[1.65]">{body}</p> : null}
      {pricesHref ? (
        <a href={pricesHref} className={`${styles.btn} mt-8`}>
          See services and prices
        </a>
      ) : null}
    </>
  );
  const columns = ["", "", "sm:grid-cols-2", "sm:grid-cols-3", "grid-cols-2 lg:grid-cols-4"][Math.min(facts.length, 4)];

  return (
    <section id="about" aria-labelledby="about-title" className={styles.section}>
      {image ? (
        <div className="grid lg:grid-cols-[5fr_7fr]">
          <div className={`${room} flex flex-col justify-center lg:order-1`}>
            <h2 id="about-title" className={h2}>
              {heading}
            </h2>
            <div className="mt-6">{words}</div>
          </div>
          <div className="relative aspect-[4/3] border-t border-[var(--sl-ink)] lg:order-2 lg:aspect-auto lg:min-h-[38rem] lg:border-l lg:border-t-0">
            <Image src={image} alt="" fill sizes={capPhoneDensity("(min-width: 1024px) 58vw, 100vw")} className="object-cover" />
          </div>
        </div>
      ) : (
        <div className={styles.split}>
          <div className={`${room} max-lg:pb-0`}>
            <h2 id="about-title" className={h2}>
              {heading}
            </h2>
          </div>
          <div className={`${room} max-lg:pt-6`}>{words}</div>
        </div>
      )}
      {facts.length ? (
        <dl className={`${styles.rooms} ${columns}`}>
          {facts.map((fact, index) => (
            <div key={index} className="flex flex-col-reverse justify-end px-5 py-6 md:px-8 lg:px-10">
              <dt className={`mt-1 leading-snug ${muted}`}>{fact.label}</dt>
              <dd className={`${styles.title} text-[clamp(1.375rem,1.1rem+0.9vw,2rem)]`}>{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {sample ? (
        <div className="border-t border-[var(--sl-ink)] px-5 py-3 md:px-8 lg:px-10">
          <SampleNote show>Sample facts, shown until you add your own.</SampleNote>
        </div>
      ) : null}
    </section>
  );
}

/** With photos, each person has a room. Without any, the team reads as a plain directory, not a row of blanks. */
export function Team({ heading, intro, people, sample }: { heading: string; intro: string; people: StaffMember[]; sample: boolean }) {
  const pictured = people.some((person) => person.photoUrl);
  const intros = (
    <>
      <h2 id="team-title" className={h2}>
        {heading}
      </h2>
      {intro ? <p className="mt-4 max-w-[46ch] whitespace-pre-line text-[1.0625rem] leading-relaxed">{intro}</p> : null}
      <SampleNote show={sample} className="mt-4">
        Sample team and photos, shown for this demo.
      </SampleNote>
    </>
  );

  if (!pictured) {
    return (
      <section id="team" aria-labelledby="team-title" className={`${styles.section} ${styles.split}`}>
        <div className={`${room} max-lg:pb-8`}>{intros}</div>
        <ul>
          {people.map((person, index) => (
            <li
              key={person.id}
              className={`grid gap-x-8 gap-y-2 border-[var(--sl-ink)] px-5 py-7 md:grid-cols-2 md:px-8 lg:px-10 lg:py-9 ${
                index ? "border-t" : "max-lg:border-t"
              }`}
            >
              <div className="min-w-0">
                <h3 className={`${styles.title} text-[clamp(1.875rem,1.4rem+1.9vw,3rem)]`}>{person.name}</h3>
                {person.role ? <p className={`mt-1 ${muted}`}>{person.role}</p> : null}
              </div>
              {person.bio ? <p className="max-w-[48ch] self-center leading-relaxed">{person.bio}</p> : null}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const columns = people.length === 1 ? "sm:grid-cols-2" : people.length === 2 || people.length === 4 ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <section id="team" aria-labelledby="team-title" className={styles.section}>
      <div className={room}>{intros}</div>
      <ul className={`${styles.rooms} ${columns}`}>
        {people.map((person) => (
          <li key={person.id}>
            <div className="relative aspect-[4/5] overflow-hidden border-b border-[var(--sl-ink)] bg-[var(--sl-accent-soft)]">
              {person.photoUrl ? (
                <Image
                  src={person.photoUrl}
                  alt={person.name}
                  fill
                  sizes={capPhoneDensity("(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw")}
                  className="object-cover object-[50%_25%]"
                />
              ) : (
                <span aria-hidden className={`${styles.display} absolute bottom-4 left-5 text-[7rem] md:left-8`}>
                  {person.name.trim().charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="px-5 py-6 md:px-8">
              <h3 className={h3}>{person.name}</h3>
              {person.role ? <p className={`mt-1 ${muted}`}>{person.role}</p> : null}
              {person.bio ? <p className="mt-3 max-w-[48ch] leading-relaxed">{person.bio}</p> : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
