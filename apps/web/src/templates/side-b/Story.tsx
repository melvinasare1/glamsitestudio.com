import { Photo, SampleNote, container, h2, quiet } from "./parts";
import styles from "./sideb.module.css";

/**
 * The salon's story in the plum room. The photo runs off the edge of the
 * screen and throws its warm light across the wall; key facts close the
 * section in one line of big type.
 */
export function Story({
  heading,
  body,
  image,
  name,
  facts,
  sample,
}: {
  heading: string;
  body: string;
  image: string;
  name: string;
  facts: { value: string; label: string }[];
  sample: boolean;
}) {
  const [lead, ...rest] = body.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  return (
    <section id="about" aria-labelledby="about-title" className={`${styles.room} relative overflow-hidden pb-20 md:pb-32 ${image ? "lg:pt-32" : "pt-20 md:pt-32"}`}>
      <div className={`${container} relative grid gap-12 lg:grid-cols-12 lg:gap-x-12`}>
        {image ? (
          <div className="lg:col-span-5">
            <div className={styles.storyPhoto}>
              <Photo src={image} alt={`At ${name}`} sizes="(min-width: 1024px) 46vw, 100vw" />
            </div>
          </div>
        ) : null}
        <div className={image ? "lg:col-span-6 lg:col-start-7 lg:self-center" : "lg:col-span-8"}>
          <h2 id="about-title" className={h2}>
            {heading}
          </h2>
          <p className="mt-8 max-w-[36rem] text-[1.3125rem] font-medium leading-[1.5] md:text-[1.5rem]">{lead}</p>
          {rest.length ? (
            <div className={`mt-6 grid max-w-[36rem] gap-5 text-[1.0625rem] leading-[1.7] md:text-[1.125rem] ${quiet}`}>
              {rest.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      {facts.length ? (
        <div className={`${container} relative mt-16 md:mt-28`}>
          <dl className={styles.facts}>
            {facts.map((fact, index) => (
              <div key={`${fact.value}-${index}`} className="flex flex-col-reverse justify-end gap-2">
                <dt className={`max-w-[22ch] text-[1rem] leading-snug ${quiet}`}>{fact.label}</dt>
                <dd className={`${styles.display} ${styles.factValue}`}>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <SampleNote show={sample} className="mt-8">
            Sample facts, shown until the owner adds their own.
          </SampleNote>
        </div>
      ) : null}
    </section>
  );
}
