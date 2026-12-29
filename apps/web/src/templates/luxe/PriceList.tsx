"use client";

import { useState } from "react";
import { externalProps } from "./parts";
import styles from "./luxe.module.css";

export type PriceRow = {
  id: string;
  name: string;
  description: string;
  duration: string;
  price: string;
  /** Where Book goes for this service, or null when it can't be booked online. */
  href: string | null;
};
export type PriceGroup = { id: string; name: string; rows: PriceRow[] };

/**
 * The price list, one block per category. The categories double as a filter:
 * a list beside the prices on wide screens, a swipeable row above them on
 * phones.
 */
export function PriceList({ groups, intro }: { groups: PriceGroup[]; intro: React.ReactNode }) {
  const [active, setActive] = useState("all");
  const shown = groups.filter((group) => active === "all" || active === group.id);
  const filters = [{ id: "all", name: "All services" }, ...groups.map(({ id, name }) => ({ id, name }))];

  return (
    <div className={styles.prices}>
      <div className={styles.pricesIntro}>
        {intro}
        {groups.length > 1 ? (
          <div role="group" aria-label="Filter services" className={styles.filters}>
            {filters.map((filter) => (
              <button key={filter.id} type="button" aria-pressed={filter.id === active} onClick={() => setActive(filter.id)}>
                {filter.name}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className={styles.menu}>
        {shown.map((group) => (
          <section key={group.id} aria-label={group.name} className={styles.menuGroup}>
            {groups.length > 1 ? <h3>{group.name}</h3> : null}
            <ul>
              {group.rows.map((row) => (
                <li key={row.id} className={styles.service}>
                  <p className={styles.serviceName}>{row.name}</p>
                  {row.description ? <p className={styles.serviceNote}>{row.description}</p> : null}
                  <p className={styles.servicePrice}>{row.price}</p>
                  <p className={styles.serviceTime}>{row.duration}</p>
                  {row.href ? (
                    <a href={row.href} {...externalProps(row.href)} aria-label={`Book ${row.name}`} className={styles.serviceBook}>
                      Book
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
