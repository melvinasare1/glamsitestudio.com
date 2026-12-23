import { Photo, SampleNote, container, h2, quiet } from "./parts";
import styles from "./platform.module.css";

/** The studio's story: large type beside a tall photo, facts underneath as plain figures. */
export function About({ heading, body, image, name, facts, demo }: { heading: string; body: string; image: string; name: string; facts: { value: string; label: string }[]; demo: boolean }) {
  const paragraphs = body.split(/\n\s*\n/).filter((part) => part.trim());
  return (
    <section id="about" aria-labelledby="about-title" className="bg-[var(--p8-concrete)]">
      <div className={image ? "grid lg:grid-cols-2" : ""}>
        {image ? (
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[44rem]">
            <Photo src={image} alt={`At ${name}`} sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        ) : null}
        <div className={image ? "px-5 py-14 sm:px-8 md:py-20 lg:max-w-[46rem] lg:px-16 lg:py-24" : `${container} py-16 md:py-24`}>
          <h2 id="about-title" className={h2}>
            {heading}
          </h2>
          {paragraphs.map((part, index) => (
            <p key={index} className={`max-w-[38rem] whitespace-pre-line ${index ? "mt-4 text-[1.0625rem] leading-[1.65]" : "mt-6 text-[1.3125rem] leading-[1.5]"}`}>
              {part}
            </p>
          ))}
          {facts.length ? (
            <dl className={`${styles.facts} mt-10`}>
              {facts.map((fact) => (
                <div key={fact.value + fact.label} className="flex flex-col-reverse">
                  <dt className={quiet}>{fact.label}</dt>
                  <dd className={`${styles.sign} text-[2.25rem]`}>{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <SampleNote demo={demo && facts.length > 0} className="mt-5">
            Sample facts for this demo.
          </SampleNote>
        </div>
      </div>
    </section>
  );
}
