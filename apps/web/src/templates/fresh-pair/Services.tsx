"use client";

import { useState } from "react";
import { Button, Photo, TextLink, container, h2, quiet } from "./parts";
import styles from "./freshpair.module.css";

export type Row = {
  id: string;
  name: string;
  description: string;
  duration: string;
  price: string;
  image: string;
  people: string;
  /** Goes straight to this service on the studio's own booking page. */
  href: string;
  bookable: boolean;
};
export type Group = { id: string; name: string; rows: Row[] };

/**
 * The price list and its size label. Every service, time and price is always
 * on the page; picking one writes it up on the label sewn beside the list,
 * with a Book button that carries the choice into booking. On phones the
 * label is a strip along the bottom of the list, once something is picked.
 */
export function Services({ heading, intro, groups, bookLabel, askHref }: { heading: string; intro: string; groups: Group[]; bookLabel: string; askHref: string | null }) {
  const [picked, setPicked] = useState<string | null>(null);
  const rows = groups.flatMap((group) => group.rows.map((row) => ({ ...row, group: group.name })));
  const row = rows.find((item) => item.id === picked) ?? rows[0];
  const action = row.bookable ? { href: row.href, label: bookLabel } : { href: askHref ?? row.href, label: "Ask about this" };

  return (
    <section id="services" aria-labelledby="services-title" className={`${styles.bench} pt-20 md:pt-28`}>
      <div className={container}>
        <div className="grid items-end gap-x-12 gap-y-5 lg:grid-cols-12">
          <h2 id="services-title" className={`${h2} lg:col-span-7`}>
            {heading}
          </h2>
          {intro ? <p className={`max-w-[46ch] text-[1.0625rem] leading-relaxed lg:col-span-5 ${quiet}`}>{intro}</p> : null}
        </div>

        <div className="mt-12 grid gap-x-14 pb-16 md:mt-16 md:pb-28 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {groups.map((group) => (
              <fieldset key={group.id} id={`services-${group.id}`} className="mb-12 min-w-0 last:mb-0">
                <legend className={`${styles.mold} ${styles.groupName}`}>{group.name}</legend>
                {group.rows.map((item) => (
                  <label key={item.id} className={styles.row}>
                    <input
                      type="radio"
                      name="fresh-pair-service"
                      value={item.id}
                      checked={item.id === row.id}
                      onChange={() => setPicked(item.id)}
                      onClick={() => setPicked(item.id)}
                      className="sr-only"
                    />
                    <span aria-hidden className={styles.eyelet} />
                    <span className="min-w-0">
                      <span className="block text-[1.1875rem] font-bold leading-snug">{item.name}</span>
                      <span className={`mt-0.5 block text-[1rem] leading-normal ${quiet}`}>
                        {item.duration}
                        {item.description ? <span className="block max-w-[48ch]">{item.description}</span> : null}
                      </span>
                    </span>
                    <span className={`${styles.price} ${styles.mold}`}>{item.price}</span>
                  </label>
                ))}
              </fieldset>
            ))}
          </div>

          <aside aria-label="Your pick" className="hidden lg:col-span-5 lg:block">
            <div className={styles.tongue}>
              <div aria-hidden className={styles.loops} />
              {row.image ? (
                <div className="relative mb-5 aspect-[16/9] overflow-hidden rounded-[0.5rem]">
                  <Photo key={row.image} src={row.image} alt="" sizes="480px" />
                </div>
              ) : null}
              <div aria-live="polite">
                <p className={`${styles.mold} text-[1.625rem] leading-[1.15]`}>{row.name}</p>
                <dl className={styles.labelGrid}>
                  <div>
                    <dt>Price</dt>
                    <dd>{row.price}</dd>
                  </div>
                  <div>
                    <dt>Time</dt>
                    <dd>{row.duration}</dd>
                  </div>
                  <div>
                    <dt>From the menu</dt>
                    <dd>{row.group}</dd>
                  </div>
                  <div>
                    <dt>Done by</dt>
                    <dd>{row.people || "Anyone on the team"}</dd>
                  </div>
                </dl>
              </div>
              <Button href={action.href} className="mt-5 w-full">
                {action.label}
              </Button>
              {askHref ? (
                <p className="mt-3 text-center">
                  <TextLink href={askHref}>Not sure what to pick? Ask us</TextLink>
                </p>
              ) : null}
            </div>
          </aside>
        </div>
      </div>

      <div className={`${styles.strip} lg:hidden`} data-on={picked !== null}>
        <div className="min-w-0" aria-live="polite">
          {picked !== null ? (
            <>
              <p className="truncate font-bold">{row.name}</p>
              <p className="text-[0.9375rem]">
                {row.price}, {row.duration}
              </p>
            </>
          ) : null}
        </div>
        {picked !== null ? (
          <Button href={action.href} arrow={false} className="shrink-0">
            {action.label}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
