import { Panel, Photo, SampleNote, container, h2 } from "./parts";
import styles from "./freshpair.module.css";

/** The story on the heel panel, its edge cut into the photo; key facts below as the grid on a size label. */
export function Story({ heading, body, image, facts, sample }: { heading: string; body: string; image: string; facts: { value: string; label: string }[]; sample: boolean }) {
  const [lead, ...rest] = body.split(/\n{2,}/).filter(Boolean);
  return (
    <section id="about" aria-labelledby="about-title" className={styles.story} data-photo={Boolean(image)}>
      {image ? (
        <div className={styles.storyPhoto}>
          <Photo src={image} alt="" sizes="(min-width: 1024px) 46vw, 100vw" className="object-[50%_55%]" />
          <Panel
            shape="M100 0 H74 C72 20 90 34 90 54 C90 74 84 88 80 100 H100 Z"
            stitches={["M76.6 0 C74.6 19 92.6 33.4 92.6 54 C92.6 74.6 86.6 88.4 82.8 100", "M78.4 0 C76.4 18.4 94.4 33 94.4 54 C94.4 75 88.4 88.8 84.6 100"]}
            fill="var(--heel)"
            thread="var(--on-heel)"
            className="hidden lg:block"
          />
          <Panel shape="M0 100 V84 C24 98 44 70 66 84 C80 92 90 90 100 82 V100 Z" stitches={["M0 88 C24 102 44 74 66 88 C80 96 90 94 100 86"]} fill="var(--heel)" thread="var(--on-heel)" className="lg:hidden" />
        </div>
      ) : null}
      <div className={styles.storyCopy}>
        <h2 id="about-title" className={h2}>
          {heading}
        </h2>
        <p className="mt-7 max-w-[34ch] text-[1.3125rem] font-semibold leading-[1.45]">{lead}</p>
        {rest.map((paragraph) => (
          <p key={paragraph} className="mt-4 max-w-[54ch] whitespace-pre-line text-[1.0625rem] leading-[1.65]">
            {paragraph}
          </p>
        ))}
        {facts.length ? (
          <>
            <dl className={`${styles.facts} mt-10`}>
              {facts.map((fact) => (
                <div key={`${fact.value}-${fact.label}`}>
                  <dt className="sr-only">{fact.label || fact.value}</dt>
                  <dd>
                    <span className={`${styles.mold} block text-[1.5rem] leading-tight`}>{fact.value}</span>
                    {fact.label ? (
                      <span aria-hidden className="mt-1 block text-[0.9375rem] leading-snug">
                        {fact.label}
                      </span>
                    ) : null}
                  </dd>
                </div>
              ))}
            </dl>
            <SampleNote show={sample} className={`${container} !px-0 mt-3`}>
              Sample facts for the demo.
            </SampleNote>
          </>
        ) : null}
      </div>
    </section>
  );
}
