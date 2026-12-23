import { Button, Photo, TextLink, container, externalProps, quiet } from "./parts";
import styles from "./kiln.module.css";

export type MenuGroup = {
  id: string;
  name: string;
  photo: { src: string; alt: string } | null;
  rows: { id: string; name: string; description: string; duration: string; price: string; unpriced: boolean; href: string | null }[];
};

/**
 * The studio menu, straight on the clay. Each category's name stays beside its
 * services while you read them; the services are big type and a price, with
 * the time and details underneath. Nothing is hidden behind a tab.
 */
export function Menu({
  heading,
  intro,
  groups,
  bookHref,
  bookLabel,
  askHref,
}: {
  heading: string;
  intro: string;
  groups: MenuGroup[];
  bookHref: string;
  bookLabel: string;
  askHref: string | null;
}) {
  return (
    <section id="menu" aria-labelledby="menu-title" className={`${styles.clay} py-20 md:py-28 lg:py-32`}>
      <div className={container}>
        <div className="grid gap-x-14 gap-y-6 lg:grid-cols-12">
          <h2 id="menu-title" className={`${styles.display} ${styles.h2} lg:col-span-7`}>
            {heading}
          </h2>
          {intro ? <p className="max-w-[34rem] self-end text-[1.125rem] leading-relaxed lg:col-span-5">{intro}</p> : null}
        </div>

        {groups.length > 1 ? (
          <nav aria-label="Service categories" className="mt-8">
            <ul className="flex flex-wrap gap-x-7">
              {groups.map((group) => (
                <li key={group.id}>
                  <TextLink href={`#menu-${group.id}`}>{group.name}</TextLink>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <div className="mt-12 lg:mt-20">
          {groups.map((group) => (
            <section key={group.id} id={`menu-${group.id}`} aria-labelledby={`menu-${group.id}-title`} className={`${styles.group} grid gap-x-14 lg:grid-cols-12`}>
              <div className={`${styles.groupHead} lg:col-span-5`}>
                <h3 id={`menu-${group.id}-title`} className={`${styles.display} ${styles.groupName}`}>
                  {group.name}
                </h3>
                {group.photo ? (
                  <div className={`${styles.piece} relative mt-6 hidden aspect-[4/3] w-full max-w-[21rem] overflow-hidden lg:block`}>
                    <Photo src={group.photo.src} alt={group.photo.alt} sizes="(min-width: 1024px) 21rem, 1px" />
                  </div>
                ) : null}
              </div>
              <ul className="lg:col-span-7">
                {group.rows.map((row) => (
                  <li key={row.id} className={`${styles.row} border-b ${styles.rule} py-5`}>
                    <div className="flex items-baseline justify-between gap-6">
                      <h4 className={`${styles.display} min-w-0 break-words text-[1.4375rem] leading-[1.15] lg:text-[1.625rem]`}>
                        {row.href ? (
                          <a href={row.href} {...externalProps(row.href)} className={styles.rowLink}>
                            <span className="sr-only">Book </span>
                            {row.name}
                          </a>
                        ) : (
                          row.name
                        )}
                      </h4>
                      {row.unpriced ? (
                        // A phrase, not a figure: smaller, and free to wrap beside the name on phones.
                        <p className="max-w-[45%] shrink-0 text-right font-semibold leading-snug">{row.price}</p>
                      ) : (
                        <p className={`${styles.display} shrink-0 whitespace-nowrap text-[1.4375rem] leading-[1.15] tabular-nums lg:text-[1.625rem]`}>{row.price}</p>
                      )}
                    </div>
                    <p className={`mt-1.5 max-w-[36rem] pr-8 leading-relaxed ${quiet}`}>
                      <span className="font-semibold">{row.duration}</span>
                      {row.description ? <span className="ml-3">{row.description}</span> : null}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 lg:mt-16">
          <Button href={bookHref}>{bookLabel}</Button>
          {askHref ? <TextLink href={askHref}>Not sure what to book? Ask us</TextLink> : null}
        </div>
      </div>
    </section>
  );
}
