import { BLOOMS, CHATTER, SPRIG, type BloomName } from "./blooms";
import styles from "./petal.module.css";

/**
 * The linocut flowers. Their shapes are defined once per page (PrintDefs) and
 * stamped wherever they're needed with <use>, so repeats cost a few bytes.
 * Colours come from CSS variables: --bloom, --cut, --key and --stem.
 */
export function PrintDefs({ names }: { names: BloomName[] }) {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        {names.map((name) => {
          const bloom = BLOOMS[name];
          return (
            <g key={name}>
              <g id={`pp-${name}-petals`}>
                {bloom.petals.map((ring, index) => (
                  <path key={index} d={ring} fill="var(--bloom)" stroke="var(--cut)" style={{ strokeWidth: "var(--cut-width, 5)" }} />
                ))}
                <path d={bloom.cuts} fill="var(--cut)" />
              </g>
              <g id={`pp-${name}-key`}>
                <path d={bloom.key} fill="var(--key)" />
                {bloom.eye ? <path d={bloom.eye} fill="var(--bloom)" /> : null}
              </g>
              <g id={`pp-${name}-stem`}>
                <path d={bloom.stem} fill="var(--stem)" />
                <path d={bloom.veins} fill="var(--cut)" />
              </g>
            </g>
          );
        })}
        <g id="pp-sprig">
          <path d={SPRIG.leaf} fill="var(--stem)" />
          <path d={SPRIG.cuts} fill="var(--cut)" />
        </g>
        <path id="pp-chatter-head" d={CHATTER.head} fill="var(--bloom)" />
        <path id="pp-chatter-plant" d={CHATTER.plant} fill="var(--bloom)" />
      </defs>
    </svg>
  );
}

/**
 * One printed flower. "head" is the bloom alone, "plant" has its stem and
 * leaves. The colour block and the dark key block start slightly out of
 * register and slide into place as the print scrolls in.
 */
export function Bloom({
  name,
  form = "head",
  chatter = false,
  plain = false,
  className = "",
}: {
  name: BloomName;
  form?: "head" | "plant";
  /** Show the gouge ridges in the block's margin. */
  chatter?: boolean;
  /** Colour block only, for printing type over. */
  plain?: boolean;
  className?: string;
}) {
  const box = form === "plant" ? "-235 -235 470 760" : chatter ? "-270 -270 540 540" : "-205 -205 410 410";
  return (
    <svg aria-hidden viewBox={box} className={`${styles.print} ${className}`}>
      {chatter ? <use href={`#pp-chatter-${form}`} /> : null}
      {form === "plant" ? <use href={`#pp-${name}-stem`} /> : null}
      <use href={`#pp-${name}-petals`} className={styles.colorBlock} />
      {plain ? null : <use href={`#pp-${name}-key`} className={styles.keyBlock} />}
    </svg>
  );
}

export function Sprig({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="-165 -600 330 605" className={`${styles.print} ${className}`}>
      <use href="#pp-sprig" />
    </svg>
  );
}

/** The knife-cut top edge of a coloured section, laid over the one before it. */
export function CutEdge({ color }: { color: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1600 30" preserveAspectRatio="none" className={styles.cutEdge} style={{ color }}>
      <path
        fill="currentColor"
        d="M0 31V14L74 9L151 17L240 6L322 12L391 5L486 16L570 10L655 19L742 7L820 13L913 4L998 15L1080 9L1171 18L1256 8L1340 14L1432 5L1519 13L1600 8V31Z"
      />
    </svg>
  );
}
