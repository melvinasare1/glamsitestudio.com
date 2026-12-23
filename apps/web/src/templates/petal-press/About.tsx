import { Photo, SampleNote, container, h2 } from "./parts";
import styles from "./petal.module.css";

/** The studio's story beside one tall photo, then its key facts in block letters. */
export function About({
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
  const paragraphs = body.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  return (
    <section id="about" aria-labelledby="about-title" className={`${styles.ground} relative py-20 md:py-28`}>
      <div className={container}>
        <div className={image ? "grid gap-10 lg:grid-cols-12 lg:gap-x-14" : ""}>
          <div className={image ? "lg:col-span-7 lg:self-center" : "max-w-[52rem]"}>
            <h2 id="about-title" className={h2}>
              {heading}
            </h2>
            <div className="mt-8 grid max-w-[38rem] gap-5 text-[1.125rem] leading-[1.65]">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className={index === 0 ? "text-[1.375rem] font-medium leading-[1.45]" : ""}>
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
          {image ? (
            <div className={`${styles.cutPhoto} relative aspect-[4/5] lg:col-span-5`}>
              <Photo src={image} alt={`At ${name}`} sizes="(min-width: 1360px) 520px, (min-width: 1024px) 38vw, 92vw" />
            </div>
          ) : null}
        </div>
        {facts.length ? (
          <>
            <ul className="mt-16 grid gap-x-10 gap-y-8 sm:grid-cols-2 md:mt-20 lg:flex lg:justify-between">
              {facts.map((fact, index) => (
                <li key={`${fact.value}-${index}`} className="lg:max-w-[16rem]">
                  <span className={`${styles.block} block text-[clamp(2.25rem,1.8rem+1.6vw,3.25rem)]`}>{fact.value}</span>
                  {fact.label ? <span className="mt-1 block text-[1.0625rem] font-medium">{fact.label}</span> : null}
                </li>
              ))}
            </ul>
            <SampleNote show={sample} className="mt-6">
              Sample facts, shown until the owner adds their own.
            </SampleNote>
          </>
        ) : null}
      </div>
    </section>
  );
}
