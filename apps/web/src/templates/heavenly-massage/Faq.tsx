"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { Section, TextLink, container, h2, sectionPad, type Ground } from "./parts";
import styles from "./hm.module.css";

/** Questions on the left, answers opening in place beneath each one. */
export function Faq({
  ground,
  heading,
  items,
  askHref,
}: {
  ground: Ground;
  heading: string;
  items: { question: string; answer: string }[];
  askHref: string | null;
}) {
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const base = useId();
  const toggle = (index: number) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  return (
    <Section id="faqs" ground={ground} labelledBy="hm-faqs-title">
      <div className={`${container} ${sectionPad}`}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-4">
            <h2 id="hm-faqs-title" className={h2}>
              {heading}
            </h2>
            {askHref ? (
              <p className="mt-6 text-[1rem] opacity-80">
                Something else?{" "}
                <TextLink href={askHref} className="opacity-100">
                  Ask us
                </TextLink>
              </p>
            ) : null}
          </div>
          <ul className="border-t border-[color-mix(in_srgb,currentColor_16%,transparent)] lg:col-span-8">
            {items.map((item, index) => {
              const isOpen = open.has(index);
              const panel = `${base}-answer-${index}`;
              return (
                <li key={index} className="border-b border-[color-mix(in_srgb,currentColor_16%,transparent)]">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panel}
                      onClick={() => toggle(index)}
                      className="flex min-h-16 w-full items-center justify-between gap-6 py-5 text-left text-[1.125rem] font-medium leading-snug"
                    >
                      {item.question}
                      <Plus
                        aria-hidden
                        className={`size-5 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? "rotate-45" : ""}`}
                      />
                    </button>
                  </h3>
                  <div id={panel} data-open={isOpen} className={styles.answer} aria-hidden={!isOpen}>
                    <div className="overflow-hidden">
                      <p className="max-w-[62ch] pb-6 text-[1rem] leading-relaxed opacity-80">{item.answer}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}
