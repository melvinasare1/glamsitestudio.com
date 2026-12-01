import { Photo, container, h2 } from "./parts";
import { WordHighlight } from "./WordHighlight";

/**
 * The salon's story on the quiet secondary field. The first paragraph is the
 * statement (set large, inked word by word as it's read); the rest sits
 * beside the photo.
 */
export function About({ heading, body, image, name }: { heading: string; body: string; image: string; name: string }) {
  const [statement, ...rest] = body
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="bg-[var(--at-clay)] py-20 text-[var(--at-on-clay)] md:py-28"
    >
      <div className={`${container} grid gap-y-10 md:grid-cols-12 md:gap-x-8 lg:gap-x-12`}>
        {/* Wide screens: heading, statement and story in the left column; the photo beside them, top-aligned. */}
        <div className="md:col-span-7">
          <h2 id="about-title" className={h2}>
            {heading}
          </h2>
          {statement ? (
            <WordHighlight
              text={statement}
              className="mt-8 max-w-[24ch] font-[family-name:var(--at-heading)] text-[clamp(1.75rem,1.05rem+2.4vw,3.25rem)] leading-[1.12] tracking-[-0.012em] [font-stretch:var(--at-heading-stretch)] md:mt-12"
            />
          ) : null}
          {rest.length ? (
            <div className="mt-10 max-w-[56ch] space-y-5 text-[1.0625rem] leading-[1.7] md:mt-14">
              {rest.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          ) : null}
        </div>
        {image ? (
          <div className="relative aspect-[4/5] overflow-hidden md:col-span-5 md:mt-3">
            <Photo src={image} alt={`Inside ${name}`} sizes="(min-width: 768px) 40vw, 100vw" />
          </div>
        ) : null}
      </div>
    </section>
  );
}
