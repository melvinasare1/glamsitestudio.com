import { Plus } from "lucide-react";
import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Socials, h2, h3, muted, room, type SocialLink } from "./parts";
import styles from "./salon.module.css";
import { Hours, type Day } from "./Today";

export function Questions({ heading, items }: { heading: string; items: { question: string; answer: string }[] }) {
  return (
    <section id="questions" aria-labelledby="questions-title" className={`${styles.section} ${styles.split}`}>
      <div className={`${room} max-lg:pb-8`}>
        <h2 id="questions-title" className={h2}>
          {heading}
        </h2>
      </div>
      <div>
        {items.map((item, index) => (
          <details key={index} className={`border-[var(--sl-ink)] ${index ? "border-t" : "max-lg:border-t"}`}>
            <summary className="flex min-h-[4.5rem] cursor-pointer list-none items-center justify-between gap-6 px-5 py-5 text-[1.125rem] font-semibold leading-snug -outline-offset-4 md:px-8 lg:px-10 [&::-webkit-details-marker]:hidden">
              {item.question}
              <Plus className={`${styles.plus} size-6 shrink-0`} aria-hidden />
            </summary>
            {item.answer ? (
              <p className="max-w-[65ch] whitespace-pre-line px-5 pb-7 leading-relaxed md:px-8 lg:px-10">{item.answer}</p>
            ) : null}
          </details>
        ))}
      </div>
    </section>
  );
}

/** Where the business is and when it's open beside the map, then ways to get in touch beside the message form. */
export function Visit({
  heading,
  address,
  directions,
  hours,
  timezone,
  showMap,
  name,
  contact,
}: {
  heading: string;
  address: string;
  directions: string;
  hours: Day[];
  timezone: string;
  showMap: boolean;
  name: string;
  contact: {
    heading: string;
    intro: string;
    phone: string;
    phoneHref: string | null;
    email: string;
    whatsappHref: string | null;
    socials: SocialLink[];
    form: { slug: string; demo: boolean } | null;
  } | null;
}) {
  const showVisit = Boolean(address || hours.length);
  const map = showMap && Boolean(address);
  const where = address ? (
    <div>
      <address className="text-[1.125rem] not-italic leading-relaxed">{address}</address>
      {directions ? <p className={`mt-3 max-w-[44ch] whitespace-pre-line leading-relaxed ${muted}`}>{directions}</p> : null}
      <a
        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`${styles.btn} mt-5`}
      >
        Get directions
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  ) : null;

  return (
    <div id="contact" className="scroll-mt-[var(--sl-header)]">
      {showVisit ? (
        <section aria-labelledby="visit-title" className={`${styles.section} ${styles.split}`}>
          <div className={room}>
            <h2 id="visit-title" className={h2}>
              {heading}
            </h2>
            {where ? <div className="mt-6">{where}</div> : null}
            {map && hours.length ? <Hours days={hours} timezone={timezone} className="mt-10 max-w-[28rem]" /> : null}
          </div>
          {map ? (
            <div className="relative min-h-[22rem] bg-[var(--sl-accent-soft)] max-lg:border-t max-lg:border-[var(--sl-ink)]">
              <iframe
                title={`Map of ${name}`}
                src={mapEmbedUrl(address)}
                className={`${styles.map} absolute inset-0 h-full w-full border-0`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : hours.length ? (
            <div className={`${room} max-lg:pt-0`}>
              <Hours days={hours} timezone={timezone} className="max-w-[34rem] text-[1.0625rem]" />
            </div>
          ) : null}
        </section>
      ) : null}

      {contact ? (
        <section aria-labelledby="contact-title" className={`${styles.section} ${contact.form ? styles.split : ""}`}>
          <div className={`${room} ${contact.form ? "max-lg:pb-6" : ""}`}>
            <h2 id="contact-title" className={h2}>
              {contact.heading}
            </h2>
            {contact.intro ? <p className="mt-4 max-w-[46ch] whitespace-pre-line text-[1.0625rem] leading-relaxed">{contact.intro}</p> : null}
            <ul className="mt-6 text-[1.125rem]">
              {contact.phone ? (
                <li>
                  {contact.phoneHref ? (
                    <a href={contact.phoneHref} className={styles.link}>
                      {contact.phone}
                    </a>
                  ) : (
                    contact.phone
                  )}
                </li>
              ) : null}
              {contact.email ? (
                <li>
                  <a href={`mailto:${contact.email}`} className={`${styles.link} break-all`}>
                    {contact.email}
                  </a>
                </li>
              ) : null}
              {contact.whatsappHref ? (
                <li>
                  <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className={styles.link}>
                    Message us on WhatsApp
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ) : null}
            </ul>
            <Socials links={contact.socials} className="mt-4" />
          </div>
          {contact.form ? (
            <div className={`${room} max-lg:pt-6`}>
              <h3 className={`${h3} mb-6`}>Send us a message</h3>
              <div className={`${styles.form} max-w-[44rem]`}>
                <ContactForm slug={contact.form.slug} demo={contact.form.demo} />
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
