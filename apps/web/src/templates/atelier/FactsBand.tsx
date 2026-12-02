import { SampleNote, container } from "./parts";

/**
 * The owner's key facts read as one running line, like the spec text on the
 * side of a colour carton: each fact in the brand colour, its meaning in ink,
 * a small swatch between them. Wraps naturally at any width.
 */
export function FactsBand({ facts, demo }: { facts: { value: string; label: string }[]; demo: boolean }) {
  if (!facts.length) return null;
  return (
    <section aria-label="About the salon in brief" className="bg-[var(--at-paper)] py-14 md:py-20">
      <div className={container}>
        <ul className="font-[family-name:var(--at-heading)] text-[clamp(1.5rem,1.05rem+1.6vw,2.5rem)] leading-[1.3] tracking-[-0.01em] [font-stretch:var(--at-heading-stretch)] [text-wrap:pretty]">
          {facts.map((fact, index) => (
            <li key={`${fact.value}-${index}`} className="inline">
              {index > 0 ? (
                <span
                  aria-hidden
                  className="mx-[0.45em] inline-block size-[0.32em] translate-y-[-0.18em] bg-[var(--at-brand)]"
                />
              ) : null}
              <span className="text-[var(--at-brand-text)]">{fact.value}</span>{" "}
              <span className="text-[color-mix(in_srgb,var(--at-ink)_72%,transparent)]">{fact.label}</span>
            </li>
          ))}
        </ul>
        <SampleNote demo={demo}>Sample facts for the demo. Owners add their own.</SampleNote>
      </div>
    </section>
  );
}
