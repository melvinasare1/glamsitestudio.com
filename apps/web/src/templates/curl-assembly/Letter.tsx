import { DepartmentHead, Photo, SampleNote, container, quiet, type Department } from "./parts";
import styles from "./ca.module.css";

/** The opening sentence of the story, when it is short enough to pull out large. */
function pullQuote(body: string): string {
  const first = body.trim().split(/\n+/)[0] ?? "";
  const match = first.match(/^.+?[.!?](?=\s|$)/);
  const sentence = (match ? match[0] : first).trim();
  return sentence.length >= 24 && sentence.length <= 150 ? sentence : "";
}

/**
 * The editor's letter: the owner's story set as a magazine column with a
 * drop cap (two columns on wide screens), its opening line pulled out
 * large, the about photo, and the key facts as an "In brief" box.
 */
export function Letter({
  department,
  heading,
  body,
  image,
  name,
  facts,
  demo,
}: {
  department: Department;
  heading: string;
  body: string;
  image: string;
  name: string;
  facts: { value: string; label: string }[];
  demo: boolean;
}) {
  const paragraphs = body.split(/\n{2,}/).map((item) => item.trim()).filter(Boolean);
  const pull = pullQuote(body);

  return (
    <section id={department.id} aria-labelledby="letter-title" className="py-16 md:py-28">
      <div className={container}>
        <DepartmentHead department={department.department} number={department.number} title={heading} titleId="letter-title" />

        <div className="mt-10 grid gap-x-12 gap-y-10 md:mt-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            {pull ? (
              <blockquote className={`${styles.pull} text-[clamp(1.75rem,1.3rem+1.6vw,2.625rem)]`}>
                <span aria-hidden className={`${styles.pullMark} ${styles.display} mr-1 !font-black`}>
                  &ldquo;
                </span>
                {pull}
              </blockquote>
            ) : null}
            {image ? (
              <figure className={pull ? "mt-10" : ""}>
                <div className={`${styles.frame} aspect-[4/5]`}>
                  <Photo src={image} alt={`Inside ${name}`} sizes="(min-width: 1024px) 30vw, 100vw" />
                </div>
                <figcaption className={`${styles.text} mt-2 text-[0.9375rem] italic ${quiet}`}>Inside {name}.</figcaption>
              </figure>
            ) : null}
          </div>

          <div className="lg:col-span-8">
            <div className={`${styles.columns} ${styles.text} text-[1.1875rem] leading-[1.6] md:text-[1.25rem]`}>
              {paragraphs.map((paragraph, index) => (
                <p key={index} className={`${index ? "mt-5" : styles.dropcap} max-w-[62ch]`}>
                  {paragraph}
                </p>
              ))}
            </div>

            {facts.length ? (
              <aside aria-labelledby="brief-title" className="mt-12 border-2 border-[var(--ca-ink)] p-5 md:p-7">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 id="brief-title" className={styles.kicker}>
                    In brief
                  </h3>
                  <SampleNote demo={demo}>Sample facts</SampleNote>
                </div>
                <dl className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                  {facts.map((fact) => (
                    <div key={`${fact.value}-${fact.label}`} className={`border-t ${styles.rule} pt-3`}>
                      <dt className={`${styles.display} ${styles.upper} text-[2.25rem] !font-black`}>{fact.value}</dt>
                      <dd className={`${styles.text} mt-1 text-[1.0625rem] italic leading-snug`}>{fact.label}</dd>
                    </div>
                  ))}
                </dl>
              </aside>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
