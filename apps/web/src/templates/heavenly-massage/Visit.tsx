import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { HoursTable, type Day } from "./Hours";
import { Section, SocialLinks, TextLink, container, h2, sectionPad, type Ground, type SocialLink } from "./parts";
import styles from "./hm.module.css";

type Channel = { label: string; value: string; href: string };

/**
 * Evening. Where the studio is, when it is open, how to reach it, and a
 * message form for anything the booking page can't answer.
 */
export function Visit({
  ground,
  visit,
  contact,
  name,
}: {
  ground: Ground;
  name: string;
  visit: {
    heading: string;
    street: string;
    address: string;
    directions: string;
    showMap: boolean;
    days: Day[];
    timezone: string;
  } | null;
  contact: {
    heading: string;
    intro: string;
    channels: Channel[];
    socials: SocialLink[];
    form: { slug: string; demo: boolean } | null;
  } | null;
}) {
  const routeHref = visit?.address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(visit.address)}` : "";
  const rest = visit && visit.street ? visit.address.replace(visit.street, "").replace(/^[,\s]+/, "") : visit?.address ?? "";
  const map = visit && visit.showMap && visit.address;

  return (
    <Section id="visit" ground={ground} labelledBy={visit ? "hm-visit-title" : "hm-contact-title"}>
      <div className={`${container} ${sectionPad}`}>
        {visit ? (
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-12">
            <div className={map ? "lg:col-span-5" : "lg:col-span-7"}>
              <h2 id="hm-visit-title" className={h2}>
                {visit.heading}
              </h2>
              {visit.address ? (
                <address className="mt-10 not-italic">
                  {visit.street ? <span className={`${styles.display} block text-[2rem] leading-tight`}>{visit.street}</span> : null}
                  {rest ? <span className="mt-1 block text-[1.0625rem] opacity-75">{rest}</span> : null}
                </address>
              ) : null}
              {visit.directions ? <p className="mt-5 max-w-[46ch] text-[1.0625rem] leading-relaxed opacity-80">{visit.directions}</p> : null}
              {routeHref ? (
                <p className="mt-5">
                  <TextLink href={routeHref}>Get directions</TextLink>
                </p>
              ) : null}
              {visit.days.length ? (
                <div className="mt-12">
                  <h3 className="text-[0.9375rem] font-semibold">Opening hours</h3>
                  <HoursTable days={visit.days} timezone={visit.timezone} className="mt-3 border-t border-[color-mix(in_srgb,currentColor_16%,transparent)] text-[1rem]" />
                </div>
              ) : null}
            </div>
            {map ? (
              <div className="relative min-h-[360px] overflow-hidden bg-[var(--hm-oak)] lg:col-span-7">
                <iframe
                  title={`Map showing ${name}`}
                  src={mapEmbedUrl(visit.address)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className={`${styles.map} absolute inset-0 h-full w-full border-0`}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        {contact ? (
          <div
            id="contact"
            className={`grid scroll-mt-24 gap-12 lg:grid-cols-12 lg:gap-x-12 ${visit ? "mt-24 border-t border-[color-mix(in_srgb,currentColor_16%,transparent)] pt-16 md:mt-32 md:pt-24" : ""}`}
          >
            <div className="lg:col-span-5">
              {visit ? (
                <h2 id="hm-contact-title" className={`${styles.display} text-[clamp(2rem,1.5rem+2vw,3.25rem)] leading-[1.02]`}>
                  {contact.heading}
                </h2>
              ) : (
                <h2 id="hm-contact-title" className={h2}>
                  {contact.heading}
                </h2>
              )}
              {contact.intro ? <p className="mt-5 max-w-[44ch] text-[1.0625rem] leading-relaxed opacity-80">{contact.intro}</p> : null}
              {contact.channels.length ? (
                <dl className="mt-8 border-t border-[color-mix(in_srgb,currentColor_16%,transparent)]">
                  {contact.channels.map((channel) => (
                    <div key={channel.label} className="flex items-center justify-between gap-6 border-b border-[color-mix(in_srgb,currentColor_16%,transparent)] py-3">
                      <dt className="text-[0.9375rem] opacity-70">{channel.label}</dt>
                      <dd className="min-w-0">
                        <a href={channel.href} className="break-all text-[1rem] font-medium underline decoration-[color-mix(in_srgb,currentColor_35%,transparent)] hover:decoration-current">
                          {channel.value}
                        </a>
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <SocialLinks links={contact.socials} className="mt-6" />
            </div>
            {contact.form ? (
              <div className={`${styles.form} lg:col-span-6 lg:col-start-7`}>
                <ContactForm slug={contact.form.slug} demo={contact.form.demo} />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </Section>
  );
}
