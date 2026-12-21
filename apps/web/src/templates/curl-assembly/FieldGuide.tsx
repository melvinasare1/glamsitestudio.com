"use client";

import { useEffect, useRef, useState } from "react";
import { Button, DepartmentHead, Photo, TextLink, container, quiet, type Department } from "./parts";
import styles from "./ca.module.css";

export type GuideSection = {
  id: string;
  name: string;
  /** A service photo from this category, shown as the section's plate. */
  plate: { image: string; caption: string } | null;
  rows: { id: string; name: string; description: string; duration: string; price: string }[];
};

/**
 * Services and prices as a typographic field guide. Every category is on
 * the page at once (nothing hidden behind tabs), numbered like chapters,
 * each service an entry with its price on a dotted leader and its time
 * underneath. A sticky index (a side column on wide screens, a sideways
 * strip under the header on phones) jumps between chapters and marks the
 * one being read.
 */
export function FieldGuide({
  department,
  heading,
  intro,
  sections,
  bookHref,
  bookLabel,
  askHref,
}: {
  department: Department;
  heading: string;
  intro: string;
  sections: GuideSection[];
  bookHref: string;
  bookLabel: string;
  askHref: string | null;
}) {
  const [current, setCurrent] = useState(sections[0]?.id ?? "");
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nodes = sections
      .map((section) => document.getElementById(`menu-${section.id}`))
      .filter((node): node is HTMLElement => node !== null);
    if (!nodes.length) return;
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
        const first = nodes.find((node) => visible.get(node.id));
        if (first) setCurrent(first.id.replace(/^menu-/, ""));
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [sections]);

  // Keep the phone strip's current chapter in view without moving the page.
  useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.querySelector<HTMLElement>(`[data-id="${current}"]`);
    if (!strip || !chip) return;
    const left = chip.offsetLeft - 20;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [current]);

  const total = sections.reduce((sum, section) => sum + section.rows.length, 0);

  return (
    <section id={department.id} aria-labelledby="guide-title" className="pb-16 pt-16 md:pb-28 md:pt-28">
      <div className={container}>
        <DepartmentHead department={department.department} number={department.number} title={heading} titleId="guide-title">
          {intro ? <p className={`${styles.text} mt-5 max-w-[56ch] text-[1.1875rem] italic leading-[1.5] md:text-[1.3125rem]`}>{intro}</p> : null}
        </DepartmentHead>
      </div>

      {/* Phone index: sticks under the header while the guide is on screen. */}
      <nav
        aria-label={`${heading}: chapters`}
        className="sticky top-[var(--header)] z-30 mt-8 border-y border-[var(--ca-ink)] bg-[var(--ca-paper)] lg:hidden"
      >
        <div ref={stripRef} className={`${styles.strip} flex gap-2 overflow-x-auto px-5 py-2.5 sm:px-8`}>
          {sections.map((section, index) => (
            <a
              key={section.id}
              href={`#menu-${section.id}`}
              data-id={section.id}
              aria-current={current === section.id ? "true" : undefined}
              className={`${styles.chip} ${styles.kicker} flex min-h-10 shrink-0 items-center gap-2 border border-[var(--ca-ink)] px-3 !text-[0.9375rem]`}
            >
              <span className={styles.tabular}>{String(index + 1).padStart(2, "0")}</span>
              {section.name}
            </a>
          ))}
        </div>
      </nav>

      <div className={`${container} mt-6 grid gap-x-12 lg:mt-14 lg:grid-cols-12`}>
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-[calc(var(--header)+2rem)]">
            <p className={styles.kicker}>
              In this guide <span className={`${styles.tabular} ${quiet}`}>· {total} services</span>
            </p>
            <ol className="mt-3 border-t-2 border-[var(--ca-ink)]">
              {sections.map((section, index) => (
                <li key={section.id} className={`border-b ${styles.rule}`}>
                  <a
                    href={`#menu-${section.id}`}
                    aria-current={current === section.id ? "true" : undefined}
                    className={`${styles.indexLink} grid min-h-12 grid-cols-[2rem_1fr_auto] items-center gap-x-2 py-2 ${current === section.id ? "" : quiet}`}
                  >
                    <span className={`${styles.display} ${styles.tabular} text-[1.25rem] !font-black`}>{String(index + 1).padStart(2, "0")}</span>
                    <span className={`${styles.display} ${styles.upper} text-[1.375rem]`}>{section.name}</span>
                    <span className={styles.indexBar} aria-hidden />
                  </a>
                </li>
              ))}
            </ol>
            <div className="mt-8 grid gap-3">
              <Button href={bookHref} className="w-full">
                {bookLabel}
              </Button>
              {askHref ? (
                <p className={`${styles.text} text-[1rem] ${quiet}`}>
                  Not sure what to book? <TextLink href={askHref}>Ask us</TextLink>
                </p>
              ) : null}
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9">
          {sections.map((section, index) => (
            <article
              key={section.id}
              id={`menu-${section.id}`}
              aria-labelledby={`menu-${section.id}-title`}
              className={`scroll-mt-[calc(var(--header)+4.5rem)] lg:scroll-mt-[calc(var(--header)+1.5rem)] ${index ? "mt-14 md:mt-20" : "mt-4 lg:mt-0"}`}
            >
              <header className="grid grid-cols-[auto_1fr] items-end gap-x-4 border-b-2 border-[var(--ca-ink)] pb-3 md:gap-x-6">
                <span aria-hidden className={`${styles.categoryNumber} ${styles.tabular} text-[4rem] md:text-[6rem]`}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-6 gap-y-1">
                  <h3 id={`menu-${section.id}-title`} className={`${styles.display} ${styles.upper} text-[clamp(2.25rem,1.7rem+2vw,3.75rem)]`}>
                    {section.name}
                  </h3>
                  <p className={`${styles.kicker} ${quiet} pb-1`}>
                    {section.rows.length} {section.rows.length === 1 ? "entry" : "entries"}
                  </p>
                </div>
              </header>

              <div className="md:grid md:grid-cols-[1fr_15rem] md:gap-x-10">
                <ol>
                  {section.rows.map((row) => (
                    <li key={row.id} className={`border-b ${styles.rule} py-4 md:py-5`}>
                      <div className="flex items-baseline gap-3">
                        <h4 className={`${styles.display} text-[1.5rem] !font-bold leading-[1.05] md:text-[1.75rem]`}>{row.name}</h4>
                        <span aria-hidden className={styles.leader} />
                        <p className={`${styles.display} ${styles.tabular} shrink-0 text-right text-[1.5rem] !font-extrabold leading-[1.05] md:text-[1.75rem]`}>
                          {row.price}
                        </p>
                      </div>
                      <div className="mt-1.5 flex items-baseline justify-between gap-6">
                        {row.description ? (
                          <p className={`${styles.text} max-w-[52ch] text-[1.0625rem] leading-snug ${quiet}`}>{row.description}</p>
                        ) : (
                          <span />
                        )}
                        <p className={`${styles.kicker} ${styles.tabular} shrink-0 !text-[0.875rem] ${quiet}`}>{row.duration}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                {section.plate ? (
                  <figure className="hidden pt-5 md:block">
                    <div className={`${styles.frame} aspect-[3/4]`}>
                      <Photo src={section.plate.image} alt={section.plate.caption} sizes="15rem" />
                    </div>
                    <figcaption className={`${styles.text} mt-2 text-[0.9375rem] italic leading-snug ${quiet}`}>
                      {section.plate.caption}
                    </figcaption>
                  </figure>
                ) : null}
              </div>
            </article>
          ))}

          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 lg:hidden">
            <Button href={bookHref}>{bookLabel}</Button>
            {askHref ? <TextLink href={askHref}>Not sure? Ask us</TextLink> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
