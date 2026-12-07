"use client";

import { ArrowRight } from "lucide-react";
import { bookWith, useChoice } from "./choice";
import { Section, container, external, h2, sectionPad, type Ground } from "./parts";
import styles from "./hm.module.css";

export type MenuRow = { id: string; name: string; description: string; duration: string; price: string; bookable: boolean };
export type MenuGroup = { id: string; name: string; rows: MenuRow[] };

/**
 * The full price list. Each category's name stays beside its treatments as
 * you read down; times and prices line up in tabular figures; every
 * treatment has its own address and its own Book link.
 */
export function Menu({
  ground,
  heading,
  intro,
  groups,
  bookHref,
}: {
  ground: Ground;
  heading: string;
  intro: string;
  groups: MenuGroup[];
  bookHref: string;
}) {
  const chosen = useChoice(null);
  return (
    <Section id="menu" ground={ground} labelledBy="hm-menu-title">
      <div className={`${container} ${sectionPad}`}>
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-12">
          <h2 id="hm-menu-title" className={`${h2} lg:col-span-5`}>
            {heading}
          </h2>
          {intro ? <p className="max-w-[52ch] text-[1.0625rem] leading-relaxed opacity-80 lg:col-span-6 lg:col-start-7 lg:self-end">{intro}</p> : null}
        </div>

        <div className="mt-14 grid gap-16 md:mt-20 md:gap-20">
          {groups.map((group) => (
            <div key={group.id} id={`menu-${group.id}`} className="grid scroll-mt-24 gap-6 lg:grid-cols-12 lg:gap-x-12">
              <h3 className={`${styles.display} text-[2rem] leading-tight lg:sticky lg:top-24 lg:col-span-4 lg:self-start`}>{group.name}</h3>
              <ul className="border-t border-[color-mix(in_srgb,currentColor_16%,transparent)] lg:col-span-8">
                {group.rows.map((row) => {
                  const picked = chosen === row.id;
                  return (
                    <li
                      key={row.id}
                      id={`treatment-${row.id}`}
                      className={`grid scroll-mt-24 grid-cols-[1fr_auto] gap-x-6 gap-y-2 border-b border-[color-mix(in_srgb,currentColor_16%,transparent)] px-3 py-6 transition-colors duration-500 sm:grid-cols-[1fr_auto_auto] sm:items-baseline ${
                        picked ? "bg-[color-mix(in_srgb,var(--hm-ink)_6%,transparent)]" : ""
                      }`}
                    >
                      <div className="min-w-0">
                        <h4 className="text-[1.125rem] font-semibold leading-snug">
                          {row.name}
                          {picked ? <span className="ml-3 align-middle text-[0.8125rem] font-medium opacity-70">Your choice</span> : null}
                        </h4>
                        {row.description ? <p className="mt-1.5 max-w-[56ch] text-[0.9375rem] leading-relaxed opacity-75">{row.description}</p> : null}
                      </div>
                      <p className={`${styles.figures} whitespace-nowrap text-right text-[1rem]`}>
                        <span className="opacity-70">{row.duration}</span>
                        <span className="ml-5 font-semibold">{row.price}</span>
                      </p>
                      {row.bookable ? (
                        <a
                          href={bookWith(bookHref, row.id)}
                          {...external(bookHref)}
                          aria-label={`Book ${row.name}`}
                          className="group col-span-2 inline-flex min-h-11 items-center gap-2 justify-self-start text-[0.9375rem] font-semibold underline decoration-[color-mix(in_srgb,currentColor_35%,transparent)] hover:decoration-current sm:col-span-1 sm:justify-self-end"
                        >
                          Book
                          <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                        </a>
                      ) : (
                        <span className="hidden sm:block" />
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
