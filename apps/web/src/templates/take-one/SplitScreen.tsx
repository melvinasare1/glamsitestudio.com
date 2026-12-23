import { Photo, SampleNote, Slug, h2 } from "./parts";
import styles from "./takeone.module.css";

/**
 * The story, in split screen: a tall portrait filling one half of the frame,
 * the words on a sheet of backdrop paper in the other. Facts run underneath
 * as a strip. Without a photo the paper takes the whole width.
 */
export function SplitScreen({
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
  const [lead, ...rest] = body.split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean);
  return (
    <section id="about" aria-labelledby="about-title" className={styles.paper}>
      <div className={image ? "lg:grid lg:grid-cols-2" : ""}>
        {image ? (
          <div className="relative aspect-[4/5] overflow-hidden lg:aspect-auto lg:min-h-[46rem]">
            <Photo src={image} alt={`Portrait used to introduce ${name}`} sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        ) : null}
        <div className={`flex flex-col justify-center px-5 py-16 sm:px-8 md:py-24 lg:px-16 ${image ? "lg:pr-[max(3rem,calc((100vw-1400px)/2+3rem))]" : "mx-auto max-w-[62rem]"}`}>
          <Slug>Int. The salon — Day</Slug>
          <h2 id="about-title" className={`${h2} mt-4`}>
            {heading}
          </h2>
          <p className="mt-7 max-w-[34rem] whitespace-pre-line text-[1.25rem] font-medium leading-[1.5] md:text-[1.375rem]">{lead}</p>
          {rest.map((paragraph, index) => (
            <p key={index} className="mt-5 max-w-[34rem] whitespace-pre-line text-[1.0625rem] leading-[1.7]">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
      {facts.length ? (
        <div className={styles.room}>
          <dl className={`${styles.facts} mx-auto max-w-[1400px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12`}>
            {facts.map((fact, index) => (
              <div key={index}>
                <dt className={styles.fact}>{fact.value}</dt>
                <dd className="mt-1.5 max-w-[24ch] text-[1rem] leading-snug opacity-80">{fact.label}</dd>
              </div>
            ))}
          </dl>
          <SampleNote demo={demo} className="mx-auto max-w-[1400px] px-5 pb-8 sm:px-8 lg:px-12">
            Sample facts for the demo.
          </SampleNote>
        </div>
      ) : null}
    </section>
  );
}
