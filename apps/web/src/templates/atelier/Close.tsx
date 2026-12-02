import { Button, TextLink, container, h2, label } from "./parts";
import styles from "./atelier.module.css";

const STEPS = [
  {
    title: "Choose a service",
    text: "Every price is on the menu, so there are no surprises.",
  },
  {
    title: "Pick a stylist and a time",
    text: "Or leave it open and we'll match you.",
  },
  {
    title: "Get your confirmation",
    text: "By email, with a reminder before you come in.",
  },
];

/**
 * The page's close and its booking section: how booking works, the button,
 * a way to talk instead, and the salon's name set across the full width.
 */
export function Close({
  heading,
  body,
  bookHref,
  ctaLabel,
  onlineBooking,
  name,
  phone,
  phoneHref,
  whatsappHref,
}: {
  heading: string;
  body: string;
  bookHref: string;
  ctaLabel: string;
  /** False when the owner has online booking off and Book goes to the contact details. */
  onlineBooking: boolean;
  name: string;
  phone: string;
  phoneHref: string | null;
  whatsappHref: string | null;
}) {
  return (
    <section
      id="book"
      aria-labelledby="book-title"
      className="overflow-hidden bg-[var(--at-brand)] pt-20 text-[var(--at-on-brand)] md:pt-28"
    >
      <div className={container}>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <h2 id="book-title" className={h2}>
              {heading}
            </h2>
            {body ? <p className="mt-5 max-w-[40ch] text-[1.0625rem] leading-relaxed opacity-90">{body}</p> : null}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-7">
              <Button href={bookHref} tone="light" className="justify-center">
                {ctaLabel}
              </Button>
              {phoneHref ? <TextLink href={phoneHref}>Or call {phone}</TextLink> : null}
            </div>
            {whatsappHref ? (
              <TextLink href={whatsappHref} className="mt-1 opacity-90">
                Message us on WhatsApp
              </TextLink>
            ) : null}
          </div>

          {onlineBooking ? (
            <ol className="border-t border-[color-mix(in_srgb,currentColor_28%,transparent)] lg:col-span-6 lg:col-start-7">
              {STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-[color-mix(in_srgb,currentColor_28%,transparent)] py-5"
                >
                  <span className={`${label} pt-1.5 tabular-nums opacity-75`}>Step {index + 1}</span>
                  <span>
                    <span className="block font-[family-name:var(--at-heading)] text-[1.5rem] leading-tight [font-stretch:var(--at-heading-stretch)]">
                      {step.title}
                    </span>
                    <span className="mt-1 block opacity-85">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>

      <p
        aria-hidden
        style={{ "--chars": Math.max(4, name.length) } as React.CSSProperties}
        className={`${styles.closeName} mt-16 select-none whitespace-nowrap px-4 text-center font-[family-name:var(--at-heading)] leading-[0.78] tracking-[-0.03em] [font-stretch:var(--at-heading-stretch)] md:mt-24`}
      >
        {name}
      </p>
    </section>
  );
}
