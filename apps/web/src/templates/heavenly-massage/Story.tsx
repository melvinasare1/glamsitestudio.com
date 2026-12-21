import Image from "next/image";
import { SampleNote, Section, container, h2, sectionPad, type Ground } from "./parts";
import styles from "./hm.module.css";
import { capPhoneDensity } from "../media";

/** The studio's own words beside a photo of the room, with any facts set as figures. */
export function Story({
  ground,
  heading,
  body,
  image,
  facts,
  sample = false,
}: {
  ground: Ground;
  heading: string;
  body: string;
  image: string;
  facts: { value: string; label: string }[];
  sample?: boolean;
}) {
  const paragraphs = body.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
  return (
    <Section id="about" ground={ground} labelledBy="hm-about-title">
      <div className={`${container} ${sectionPad}`}>
        <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-x-12">
          {image ? (
            <div className="relative aspect-[4/5] overflow-hidden bg-[var(--hm-oak)] sm:aspect-[5/4] lg:col-span-6 lg:aspect-[4/5]">
              <Image src={image} alt="" fill sizes={capPhoneDensity("(min-width: 1024px) 46vw, 100vw")} className="object-cover" />
            </div>
          ) : null}
          <div className={image ? "lg:col-span-5 lg:col-start-8 lg:pb-4" : "lg:col-span-8"}>
            <h2 id="hm-about-title" className={h2}>
              {heading}
            </h2>
            <div className="mt-8 grid max-w-[60ch] gap-5 text-[1.125rem] leading-relaxed opacity-85">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        {facts.length ? (
          <dl className={`mt-16 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-[color-mix(in_srgb,currentColor_16%,transparent)] pt-10 md:mt-24 md:grid-cols-4`}>
            {facts.map((fact) => (
              <div key={`${fact.value}-${fact.label}`}>
                <dt className="sr-only">{fact.label}</dt>
                <dd className={`${styles.display} ${styles.figures} text-[clamp(2.5rem,1.8rem+2.4vw,4rem)] leading-none`}>{fact.value}</dd>
                <dd className="mt-3 max-w-[22ch] text-[0.9375rem] opacity-75">{fact.label}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {facts.length ? (
          <SampleNote demo={sample} className="mt-8">
            Sample facts, shown until real ones are added.
          </SampleNote>
        ) : null}
      </div>
    </Section>
  );
}
