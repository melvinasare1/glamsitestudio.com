import { Button, Kicker, Photo, container, h2 } from "./parts";
import styles from "./sundown.module.css";

export type Board = {
  id: string;
  name: string;
  photo: { src: string; alt: string } | null;
  rows: { id: string; name: string; description: string; duration: string; price: string }[];
};

/**
 * The club menu: every category on its own snack-bar board, laid over the
 * pool tiles. Boards are numbered and headed in turn in sun, persimmon and
 * navy; each service runs a dotted leader to its price, with its length
 * underneath. Round chips at the top jump straight to a board. Nothing is
 * hidden behind tabs, so a phone scrolls the whole menu in one go.
 */
export function ClubMenu({
  heading,
  intro,
  boards,
  bookHref,
  bookLabel,
  askHref,
}: {
  heading: string;
  intro: string;
  boards: Board[];
  bookHref: string;
  bookLabel: string;
  askHref: string | null;
}) {
  return (
    <section id="menu" aria-labelledby="menu-title" className={`${styles.tiles} border-y-2 border-[var(--sc-navy)] py-20 text-[var(--sc-on-pool)] md:py-28`}>
      <div className={container}>
        <div className="max-w-[48rem]">
          <Kicker className="bg-[var(--sc-navy)] text-[var(--sc-chalk)]">Services &amp; prices</Kicker>
          <h2 id="menu-title" className={`${h2} mt-5`}>
            {heading}
          </h2>
          {intro ? <p className="mt-5 max-w-[40rem] text-[1.125rem] font-medium leading-[1.6]">{intro}</p> : null}
        </div>

        {boards.length > 1 ? (
          <nav aria-label="Menu categories" className="mt-8">
            <ul className="flex flex-wrap gap-2.5">
              {boards.map((board) => (
                <li key={board.id}>
                  <a href={`#menu-${board.id}`} className={styles.chip}>
                    {board.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <div className={`mt-10 gap-8 md:mt-14 lg:gap-10 ${boards.length > 1 ? "md:columns-2" : "max-w-[44rem]"}`}>
          {boards.map((board, index) => (
            <article
              key={board.id}
              id={`menu-${board.id}`}
              aria-labelledby={`menu-${board.id}-title`}
              className={`${styles.board} mb-8 scroll-mt-[calc(var(--header)+1rem)] lg:mb-10`}
            >
              <header data-tone={String(index % 3)} className={`${styles.boardHead} flex items-center gap-4 border-b-2 border-[var(--sc-navy)] px-5 py-4 sm:px-7`}>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.8125rem] font-bold uppercase tracking-[0.14em]">No. {String(index + 1).padStart(2, "0")}</p>
                  <h3 id={`menu-${board.id}-title`} className={`${styles.sign} mt-1 text-[clamp(1.6rem,1.3rem+1vw,2.125rem)]`}>
                    {board.name}
                  </h3>
                </div>
                {board.photo ? (
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-[var(--sc-navy)] sm:size-24">
                    <Photo src={board.photo.src} alt={board.photo.alt} sizes="96px" />
                  </div>
                ) : null}
              </header>
              <ul className="px-5 py-3 sm:px-7">
                {board.rows.map((row) => (
                  <li key={row.id} className="border-b-2 border-dotted border-[color-mix(in_srgb,var(--sc-navy)_18%,transparent)] py-4 last:border-b-0">
                    <div className="flex items-baseline gap-3">
                      <h4 className="text-[1.125rem] font-bold leading-snug">{row.name}</h4>
                      <span aria-hidden className={styles.leader} />
                      <p className={`${styles.sign} ${styles.tabular} shrink-0 text-right text-[1.1875rem]`}>{row.price}</p>
                    </div>
                    <p className="mt-1 text-[0.9375rem] leading-[1.5] text-[color-mix(in_srgb,var(--sc-navy)_78%,transparent)]">
                      <span className="font-semibold">{row.duration}</span>
                      {row.description ? <> · {row.description}</> : null}
                    </p>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button href={bookHref}>{bookLabel}</Button>
          {askHref ? (
            <p className="text-[1.0625rem] font-medium">
              Not sure what to book?{" "}
              <a href={askHref} className={styles.link}>
                Ask us
              </a>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
