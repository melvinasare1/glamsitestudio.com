import { Kicker, Photo, SampleNote, container, h2, quiet } from "./parts";
import styles from "./sundown.module.css";

/**
 * The studio's story on white: the heading big in the sign face, the story
 * beside a square photo with the sun behind it. Key facts sit underneath as
 * pool depth markers, the tiled squares painted on a pool's edge.
 */
export function Club({
  heading,
  body,
  image,
  name,
  facts,
  demo,
}: {
  heading: string;
  body: string;
  image: string;
  name: string;
  facts: { value: string; label: string }[];
  demo: boolean;
}) {
  const paragraphs = body.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);

  return (
    <section id="about" aria-labelledby="about-title" className="py-20 md:py-28">
      <div className={container}>
        <div className={`grid gap-12 ${image ? "lg:grid-cols-12 lg:gap-x-12" : ""}`}>
          <div className={image ? "lg:col-span-7" : "max-w-[52rem]"}>
            <Kicker className="bg-[var(--sc-pool)] text-[var(--sc-on-pool)]">About the club</Kicker>
            <h2 id="about-title" className={`${h2} mt-5`}>
              {heading}
            </h2>
            <div className="mt-8 grid max-w-[40rem] gap-5 text-[1.125rem] leading-[1.7]">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className={index === 0 ? "text-[1.3125rem] font-medium leading-[1.55]" : quiet}>
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {image ? (
            <div className="relative mx-auto w-full max-w-[30rem] self-center lg:col-span-5 lg:max-w-none">
              <div aria-hidden className={`${styles.sun} absolute -bottom-6 -left-6 size-36 bg-[var(--sc-sun)] sm:size-48`} />
              <div className="relative aspect-square overflow-hidden rounded-[1.5rem] border-2 border-[var(--sc-navy)]">
                <Photo src={image} alt={`At ${name}`} sizes="(min-width: 1320px) 480px, (min-width: 1024px) 36vw, 90vw" />
              </div>
            </div>
          ) : null}
        </div>

        {facts.length ? (
          <div className="mt-16 md:mt-20">
            <ul className={`grid grid-cols-2 gap-4 sm:gap-6 ${facts.length >= 4 ? "lg:grid-cols-4" : facts.length === 3 ? "lg:grid-cols-3" : ""}`}>
              {facts.map((fact, index) => (
                <li key={`${fact.value}-${index}`} className={`${styles.depth} flex aspect-square flex-col items-center justify-center rounded-[0.75rem] p-5 text-center sm:p-8`}>
                  <span className={`${styles.sign} text-[clamp(1.75rem,1.1rem+2.6vw,3.25rem)] !leading-none`}>{fact.value}</span>
                  {fact.label ? <span className="mt-3 max-w-[16ch] text-[0.9375rem] font-medium leading-snug sm:text-[1rem]">{fact.label}</span> : null}
                </li>
              ))}
            </ul>
            <SampleNote demo={demo} className="mt-5">
              Sample facts, shown until the owner adds their own.
            </SampleNote>
          </div>
        ) : null}
      </div>
    </section>
  );
}
