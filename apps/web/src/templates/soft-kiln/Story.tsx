import { Photo, SampleNote, container } from "./parts";
import styles from "./kiln.module.css";

/** The studio's story on a slab of bare terracotta, with the facts set large along its foot. */
export function Story({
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
  const [first, ...rest] = body.split(/\n{2,}/).filter((part) => part.trim());
  return (
    <section id="about" aria-labelledby="about-title" className={`${styles.terracotta} py-20 md:py-28 lg:py-32`}>
      <div className={container}>
        <div className="grid gap-x-14 gap-y-10 lg:grid-cols-12">
          <div className={image ? "lg:col-span-6" : "lg:col-span-8"}>
            <h2 id="about-title" className={`${styles.display} ${styles.h2}`}>
              {heading}
            </h2>
            <p className="mt-8 max-w-[36rem] whitespace-pre-line text-[1.3125rem] font-medium leading-[1.5] lg:text-[1.4375rem]">{first}</p>
            {rest.map((part, index) => (
              <p key={index} className="mt-5 max-w-[36rem] whitespace-pre-line text-[1.125rem] leading-[1.65]">
                {part}
              </p>
            ))}
          </div>
          {image ? (
            <div className={`${styles.piece} relative aspect-[5/4] w-full overflow-hidden lg:col-span-6 lg:aspect-auto lg:min-h-[34rem]`}>
              <Photo src={image} alt={`At ${name}`} sizes="(min-width: 1400px) 640px, (min-width: 1024px) 46vw, 92vw" />
            </div>
          ) : null}
        </div>
        {facts.length ? (
          <>
            <dl className={`${styles.facts} mt-14 lg:mt-20`}>
              {facts.map((fact) => (
                <div key={`${fact.value}-${fact.label}`} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1 leading-snug">{fact.label}</dt>
                  <dd className={`${styles.display} text-[clamp(2rem,1.5rem+1.7vw,3.25rem)] leading-none`}>{fact.value}</dd>
                </div>
              ))}
            </dl>
            <SampleNote demo={demo} className="mt-6">
              Sample facts. Yours go here.
            </SampleNote>
          </>
        ) : null}
      </div>
    </section>
  );
}
