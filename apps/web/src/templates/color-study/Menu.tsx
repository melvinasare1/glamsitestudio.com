import { CategoryRail } from "./CategoryRail";
import { Button, Photo, TextLink, container, h2, quiet } from "./parts";
import type { Pigment } from "./pigment";
import styles from "./study.module.css";

export type MenuRow = { id: string; name: string; description: string; duration: string; price: string; bookHref: string | null };
export type MenuSheet = { id: string; name: string; photo: { src: string; alt: string } | null; rows: MenuRow[] };

/**
 * The consultation menu. Every category is its own full-width sheet of color
 * with its name set large; sheets are laid slightly off each other, so a
 * strip of mixed color marks where one ends and the next begins. Everything
 * is open on one scroll, and a rail of category names stays under the header
 * to say where you are and jump between them.
 */
export function Menu({
  heading,
  intro,
  sheets,
  pigments,
  bookHref,
  bookLabel,
  askHref,
}: {
  heading: string;
  intro: string;
  sheets: MenuSheet[];
  pigments: Pigment[];
  bookHref: string;
  bookLabel: string;
  askHref: string | null;
}) {
  return (
    <section id="menu" aria-labelledby="menu-title" className="relative isolate">
      <div className={`${container} grid gap-5 pb-10 lg:grid-cols-12 lg:items-end lg:gap-x-10 lg:pb-14`}>
        <h2 id="menu-title" className={`${h2} lg:col-span-7`}>
          {heading}
        </h2>
        {intro ? <p className={`max-w-[44ch] text-[1.125rem] leading-[1.55] lg:col-span-5 ${quiet}`}>{intro}</p> : null}
      </div>

      {sheets.length > 1 ? <CategoryRail items={sheets.map((sheet) => ({ id: `menu-${sheet.id}`, name: sheet.name }))} /> : null}

      <div className={styles.sheets}>
        {sheets.map((sheet, index) => {
          const film = pigments[index % pigments.length];
          return (
            <div key={sheet.id} id={`menu-${sheet.id}`} className={styles.sheet} style={{ color: film.text }}>
              <div aria-hidden className={`${styles.sheetFilm} ${styles.blend}`} style={{ background: film.color }} />
              <div className={`${container} relative z-10 grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-12`}>
                <div className="flex items-start justify-between gap-6 lg:col-span-4 lg:block">
                  <h3 className={`${styles.display} ${styles.sheetName}`}>{sheet.name}</h3>
                  {sheet.photo ? (
                    <div className={`${styles.tag} w-[4.5rem] shrink-0 lg:mt-8 lg:w-[9.5rem]`}>
                      <Photo src={sheet.photo.src} alt={sheet.photo.alt} sizes="160px" />
                    </div>
                  ) : null}
                </div>
                <ul className="lg:col-span-8">
                  {sheet.rows.map((row) => (
                    <li key={row.id} className={`${styles.row} py-5`}>
                      <div className="flex items-baseline justify-between gap-5">
                        <h4 className="text-[1.1875rem] font-semibold leading-snug lg:text-[1.375rem]">{row.name}</h4>
                        <p className={`${styles.tabular} max-w-[45%] shrink-0 text-right text-[1.1875rem] font-semibold leading-snug lg:text-[1.375rem]`}>{row.price}</p>
                      </div>
                      {row.description ? <p className={`mt-1.5 max-w-[54ch] text-[1.0313rem] leading-[1.5] ${quiet}`}>{row.description}</p> : null}
                      <div className="mt-1 flex min-h-11 items-center justify-between gap-5">
                        <p className={`${styles.tabular} text-[1rem] font-medium`}>{row.duration}</p>
                        {row.bookHref ? (
                          <TextLink href={row.bookHref} label={`Book ${row.name}`}>
                            Book
                          </TextLink>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      <div className={`${container} flex flex-wrap items-center gap-x-8 gap-y-3 py-14 lg:py-20`}>
        <Button href={bookHref}>{bookLabel}</Button>
        {askHref ? (
          <p className="text-[1.0625rem]">
            Not sure what your color needs? <TextLink href={askHref}>Ask us first</TextLink>
          </p>
        ) : null}
      </div>
    </section>
  );
}
