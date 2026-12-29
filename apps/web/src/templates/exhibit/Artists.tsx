"use client";

import { useState } from "react";
import { Photo, SampleNote, TextLink, container, h2, mono } from "./parts";
import styles from "./exhibit.module.css";
import { capPhoneDensity } from "../media";

export type Artist = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo: string;
  specialities: string[];
};

/**
 * The team as the show's list of artists: names set large down the right,
 * one portrait frame on the left that changes to whoever you point at or
 * tab to. Phones show each portrait beside its name.
 */
export function Artists({
  heading,
  intro,
  people,
  bookHref,
  sample,
}: {
  heading: string;
  intro: string;
  people: Artist[];
  bookHref: string;
  sample: boolean;
}) {
  const [active, setActive] = useState(0);
  const withPhotos = people.some((person) => person.photo);
  const firstName = (name: string) => name.trim().split(/\s+/)[0];

  return (
    <section id="team" aria-labelledby="team-title" className="bg-[var(--ex-floor)] py-20 text-[var(--ex-on-floor)] md:py-28">
      <div className={`${container} grid gap-6 md:grid-cols-12 md:items-end`}>
        <h2 id="team-title" className={`${h2} md:col-span-7`}>
          {heading}
        </h2>
        {intro ? <p className="max-w-[40ch] text-[1.0625rem] leading-relaxed opacity-80 md:col-span-5">{intro}</p> : null}
        <SampleNote demo={sample} className="md:col-span-12">Sample team and photos, shown for this demo.</SampleNote>
      </div>

      <div className={`${container} mt-12 grid gap-x-6 md:mt-16 lg:grid-cols-12`}>
        {withPhotos ? (
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-[calc(var(--header)+1.5rem)] aspect-[4/5] overflow-hidden bg-[var(--ex-wall)]">
              {people.map((person, index) =>
                person.photo ? (
                  <Photo
                    key={person.id}
                    src={person.photo}
                    alt=""
                    sizes={capPhoneDensity("40vw")}
                    className={`${styles.portrait} ${index === active ? "opacity-100" : "opacity-0"}`}
                  />
                ) : null,
              )}
              <p className={`${mono} absolute bottom-0 left-0 bg-[var(--ex-wall)] px-3 py-2 text-[var(--ex-ink)]`} aria-hidden>
                {people[active]?.name}
              </p>
            </div>
          </div>
        ) : null}

        <ol className={`border-t border-[color-mix(in_srgb,currentColor_30%,transparent)] ${withPhotos ? "lg:col-span-7" : "lg:col-span-12"}`}>
          {people.map((person, index) => (
            <li
              key={person.id}
              onPointerEnter={() => setActive(index)}
              onFocusCapture={() => setActive(index)}
              className="grid grid-cols-[minmax(0,38%)_1fr] gap-x-5 gap-y-3 border-b border-[color-mix(in_srgb,currentColor_30%,transparent)] py-7 sm:grid-cols-[minmax(0,30%)_1fr] lg:grid-cols-1 lg:py-9"
            >
              {person.photo ? (
                <div className="relative row-span-2 aspect-[3/4] self-start overflow-hidden bg-[var(--ex-wall)] lg:hidden">
                  <Photo src={person.photo} alt={person.name} sizes="40vw" />
                </div>
              ) : null}
              <div className={`min-w-0 ${person.photo ? "" : "col-span-2 lg:col-span-1"}`}>
                <h3 className={`${styles.vinyl} text-[clamp(2rem,1.3rem+2.6vw,3.75rem)]`}>{person.name}</h3>
                {person.role ? <p className="mt-2 text-[1.0625rem] font-medium">{person.role}</p> : null}
                {person.specialities.length ? (
                  <p className={`${mono} mt-2 opacity-75`}>{person.specialities.join(" / ")}</p>
                ) : null}
              </div>
              <div className={`min-w-0 ${person.photo ? "col-start-2" : "col-span-2 lg:col-span-1"} lg:col-start-1`}>
                {person.bio ? <p className="max-w-[50ch] text-[1rem] leading-relaxed opacity-85">{person.bio}</p> : null}
                <TextLink href={bookHref} className="mt-1">
                  Book with {firstName(person.name)}
                </TextLink>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
