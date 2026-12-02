import { Photo, SampleNote, container, h2, quiet } from "./parts";
import styles from "./lido.module.css";

/**
 * Our story, told plainly on cream: a tall photograph (in the demo, the
 * café's old yellow tiles) beside the heading, a lead paragraph, the rest of
 * the story and a few key facts set as a quiet list with hairlines.
 */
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
  const [lead, ...rest] = body.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
  return (
    <section id="about" aria-labelledby="about-title" className="py-20 md:py-32">
      <div className={`${container} grid gap-12 lg:grid-cols-12 lg:gap-x-10`}>
        {image ? (
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-[var(--lido-butter)] sm:aspect-[4/5] lg:sticky lg:top-[calc(var(--header)+2rem)]">
              <Photo src={image} alt={`${name}: ${heading}`} sizes="(min-width: 1024px) 46vw, 100vw" />
            </div>
          </div>
        ) : null}

        <div className={image ? "lg:col-span-5 lg:col-start-8 lg:pt-10" : "lg:col-span-8"}>
          <h2 id="about-title" className={`${h2} max-w-[13ch]`}>
            {heading}
          </h2>
          {lead ? <p className="mt-8 max-w-[36ch] text-[clamp(1.25rem,1.05rem+0.7vw,1.5rem)] leading-[1.5]">{lead}</p> : null}
          {rest.map((paragraph, index) => (
            <p key={index} className={`mt-5 max-w-[56ch] text-[1.0625rem] leading-[1.75] ${quiet}`}>
              {paragraph}
            </p>
          ))}

          {facts.length ? (
            <>
              <dl className="mt-12 grid grid-cols-2 border-t border-[color-mix(in_srgb,var(--lido-ink)_14%,transparent)]">
                {facts.map((fact, index) => (
                  <div
                    key={`${fact.value}-${index}`}
                    className="border-b border-[color-mix(in_srgb,var(--lido-ink)_14%,transparent)] py-5 pr-4 odd:border-r odd:pr-5 even:pl-5"
                  >
                    <dt className={`${styles.serif} text-[1.75rem] leading-none`}>{fact.value}</dt>
                    {fact.label ? <dd className={`mt-2 text-[0.9375rem] leading-snug ${quiet}`}>{fact.label}</dd> : null}
                  </div>
                ))}
              </dl>
              <SampleNote demo={demo} className="mt-4">
                Sample facts for the demo. Owners add their own.
              </SampleNote>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
