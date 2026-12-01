import { Photo, SampleNote, container, h2, mono } from "./parts";

/**
 * About, set as an exhibition's introductory wall text: the first paragraph
 * large, the rest in two narrow columns, the salon's facts as a catalogue
 * list, on the concrete floor colour. The photo bleeds off the right edge.
 */
export function WallText({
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
  const [lead, ...rest] = body
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative bg-[var(--ex-floor)] text-[var(--ex-on-floor)]"
    >
      <div className={`${container} grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:gap-x-6`}>
        <div className={image ? "lg:col-span-7" : "lg:col-span-10"}>
          <h2 id="about-title" className={h2}>
            {heading}
          </h2>
          {lead ? (
            <p className="mt-10 max-w-[30ch] text-[clamp(1.5rem,1.1rem+1.3vw,2.25rem)] font-medium leading-[1.22] tracking-[-0.018em] md:mt-14">
              {lead}
            </p>
          ) : null}
          {rest.length ? (
            <div className="mt-10 gap-10 text-[1.0625rem] leading-[1.7] sm:columns-2 md:mt-12">
              {rest.map((paragraph, index) => (
                <p key={index} className="mb-5 break-inside-avoid">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : null}

          {facts.length ? (
            <div className="mt-12 md:mt-16">
              <dl className="border-t border-[color-mix(in_srgb,currentColor_28%,transparent)]">
                {facts.map((fact, index) => (
                  <div
                    key={`${fact.value}-${index}`}
                    className="grid grid-cols-[minmax(7.5rem,auto)_1fr] gap-6 border-b border-[color-mix(in_srgb,currentColor_28%,transparent)] py-3.5"
                  >
                    <dt className={`${mono} text-[0.9375rem]`}>{fact.value}</dt>
                    <dd className="text-[1rem]">{fact.label}</dd>
                  </div>
                ))}
              </dl>
              <SampleNote demo={demo} className="mt-4">
                Sample facts for the demo. Owners add their own.
              </SampleNote>
            </div>
          ) : null}
        </div>

        {image ? (
          <figure className="relative -mx-4 sm:-mx-6 lg:sticky lg:top-[calc(var(--header)+1.5rem)] lg:col-span-5 lg:col-start-8 lg:-mr-10 lg:ml-0 lg:self-start">
            <div className="relative aspect-[4/5] overflow-hidden bg-[var(--ex-wall)]">
              <Photo src={image} alt={`Inside ${name}`} sizes="(min-width: 1024px) 42vw, 100vw" />
            </div>
          </figure>
        ) : null}
      </div>
    </section>
  );
}
