"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Photo, Slug, TextLink, container, h2, quiet } from "./parts";
import styles from "./takeone.module.css";

export type Department = {
  id: string;
  name: string;
  photo: { src: string; alt: string } | null;
  rows: { id: string; name: string; description: string; duration: string; price: string }[];
};

/**
 * Services as a call sheet: what's happening, how long it takes, what it
 * costs. Every category is on the page; the bar of category names stays under
 * the header while you read and lights the one you're in.
 */
export function CallSheet({
  heading,
  intro,
  departments,
  bookHref,
  bookLabel,
  askHref,
}: {
  heading: string;
  intro: string;
  departments: Department[];
  bookHref: string;
  bookLabel: string;
  askHref: string | null;
}) {
  const [current, setCurrent] = useState(departments[0]?.id ?? "");
  const barRef = useRef<HTMLUListElement>(null);
  const ids = departments.map((department) => department.id).join("|");

  useEffect(() => {
    const sections = ids.split("|").map((id) => document.getElementById(`services-${id}`));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id.replace("services-", ""));
      },
      { rootMargin: "-25% 0px -65% 0px" }
    );
    sections.forEach((section) => section && observer.observe(section));
    return () => observer.disconnect();
  }, [ids]);

  // Slide the bar (never the page) so the lit name is in view on phones.
  useEffect(() => {
    const bar = barRef.current;
    const link = bar?.querySelector<HTMLElement>("[aria-current]");
    if (bar && link && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: link.offsetLeft - 20 });
  }, [current]);

  return (
    <section id="services" aria-labelledby="services-title" className={`${styles.set} pb-20 pt-20 md:pb-28 md:pt-28`}>
      <div className={container}>
        <Slug>Int. The chair — Day</Slug>
        <div className="mt-4 grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
          <h2 id="services-title" className={`${h2} lg:col-span-7`}>
            {heading}
          </h2>
          {intro ? <p className={`max-w-[36rem] text-[1.0625rem] leading-[1.65] lg:col-span-5 ${quiet}`}>{intro}</p> : null}
        </div>
      </div>

      {departments.length > 1 ? (
        <nav aria-label="Service categories" className={`${styles.departments} mt-10 md:mt-14`}>
          <ul ref={barRef} className={`${container} relative flex gap-x-7 overflow-x-auto`}>
            {departments.map((department) => (
              <li key={department.id} className="shrink-0">
                <a href={`#services-${department.id}`} aria-current={current === department.id ? "true" : undefined} className={styles.department}>
                  {department.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className={container}>
        {departments.map((department) => (
          <article key={department.id} id={`services-${department.id}`} aria-labelledby={`services-${department.id}-name`} className={`${styles.call} grid gap-x-12 gap-y-6 py-12 md:py-16 lg:grid-cols-12`}>
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-[calc(var(--header)+5.5rem)]">
                <h3 id={`services-${department.id}-name`} className={`${styles.title} ${styles.h3}`}>
                  {department.name}
                </h3>
                {department.photo ? (
                  <div className="relative mt-5 aspect-[2.39/1] overflow-hidden bg-[var(--to-room)] lg:aspect-[3/2]">
                    <Photo src={department.photo.src} alt={department.photo.alt} sizes="(min-width: 1024px) 420px, 100vw" className="object-[50%_30%]" />
                  </div>
                ) : null}
              </div>
            </div>
            <ul className="lg:col-span-8">
              {department.rows.map((row) => (
                <li key={row.id} className={`${styles.row} ${styles.rule}`}>
                  <div className={styles.rowName}>
                    <p className="text-[1.1875rem] font-semibold leading-snug md:text-[1.3125rem]">{row.name}</p>
                    {row.description ? <p className={`mt-1 max-w-[44ch] text-[1rem] leading-[1.55] ${quiet}`}>{row.description}</p> : null}
                  </div>
                  <p className={`${styles.rowTime} text-[1rem] ${quiet}`}>
                    <span className="sr-only">Takes </span>
                    {row.duration}
                  </p>
                  <p className={styles.rowPrice}>{row.price}</p>
                </li>
              ))}
            </ul>
          </article>
        ))}

        <div className={`${styles.call} flex flex-wrap items-center gap-x-8 gap-y-3 pt-10`}>
          <Button href={bookHref}>{bookLabel}</Button>
          {askHref ? <TextLink href={askHref}>Not sure what to book? Ask us</TextLink> : null}
        </div>
      </div>
    </section>
  );
}
