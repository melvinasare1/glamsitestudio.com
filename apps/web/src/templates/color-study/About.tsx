import { Photo, SampleNote, Stroke, container, h2 } from "./parts";
import styles from "./study.module.css";

/**
 * How the salon works, on a full field of the main color. The photo is a cut
 * sheet that hangs over the top edge of the field with a brush stroke across
 * its corner; the facts are read off a measuring scale along the bottom.
 */
export function About({
  heading,
  body,
  image,
  name,
  facts,
  sample,
  pink,
}: {
  heading: string;
  body: string;
  image: string;
  name: string;
  facts: { value: string; label: string }[];
  sample: boolean;
  pink: string;
}) {
  const paragraphs = body.split(/\n{2,}/).filter((paragraph) => paragraph.trim());
  return (
    <section id="about" aria-labelledby="about-title" data-photo={Boolean(image)} className={`${styles.about} relative isolate text-[var(--cs-on-main)]`}>
      <div aria-hidden className={`${styles.aboutField} absolute inset-x-0 bottom-0 -z-10 bg-[var(--cs-main)]`} />
      <div className={container}>
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          {image ? (
            <div className="relative isolate self-start lg:order-2 lg:col-span-5 lg:col-start-8">
              <div className={`${styles.aboutPhoto} relative overflow-hidden`}>
                <Photo src={image} alt={`At ${name}`} sizes="(min-width: 1024px) 40vw, 90vw" />
              </div>
              <Stroke color={pink} variant={2} blend className="-bottom-6 -left-8 h-24 w-[70%] lg:-left-24 lg:h-32" />
            </div>
          ) : null}
          <div className={`${styles.aboutWords} ${image ? "lg:col-span-6" : "lg:col-span-9"}`}>
            <h2 id="about-title" className={h2}>
              {heading}
            </h2>
            <div className="mt-7 grid max-w-[36rem] gap-5 text-[1.0938rem] leading-[1.65]">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className={`whitespace-pre-line ${index === 0 && paragraphs.length > 1 ? "text-[1.3125rem] font-medium leading-[1.45] lg:text-[1.5rem]" : ""}`}>
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>

        {facts.length ? (
          <div className="mt-16 lg:mt-24">
            <dl className={styles.scale} style={{ "--marks": facts.length } as React.CSSProperties}>
              {facts.map((fact, index) => (
                <div key={index} className={styles.mark}>
                  <dt className="sr-only">{fact.label || "Fact"}</dt>
                  <dd>
                    <span className={`${styles.display} ${styles.factValue} block`}>{fact.value}</span>
                    <span aria-hidden className="mt-1 block max-w-[22ch] text-[1rem] leading-snug">
                      {fact.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <SampleNote demo={sample} className="mt-6">
              Sample facts, shown until real ones are added.
            </SampleNote>
          </div>
        ) : null}
      </div>
    </section>
  );
}
