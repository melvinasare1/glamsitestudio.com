import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Hours, type Day } from "./Hours";
import { SocialLinks, TextLink, container, h2, quiet, type SocialLink } from "./parts";
import styles from "./study.module.css";

/** Where, when and how to reach the salon, then the message form on its own sheet of accent color lapping the map. */
export function Visit({
  heading,
  directions,
  street,
  address,
  showMap,
  hours,
  timezone,
  phone,
  phoneHref,
  email,
  whatsappHref,
  socials,
  form,
}: {
  heading: string;
  directions: string;
  street: string;
  address: string;
  showMap: boolean;
  hours: Day[];
  timezone: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  whatsappHref: string | null;
  socials: SocialLink[];
  form: { slug: string; demo: boolean; heading: string; intro: string } | null;
}) {
  const routeHref = address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}` : "";
  const rest = street ? address.replace(street, "").replace(/^[,\s]+/, "") : address;
  const map = showMap && Boolean(address);

  return (
    <section id="contact" aria-labelledby="contact-title" className="py-20 lg:py-32">
      <div className={container}>
        <h2 id="contact-title" className={h2}>
          {heading}
        </h2>
        <div className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:mt-14 lg:grid-cols-12">
          <div className={hours.length ? "lg:col-span-7" : "md:col-span-2 lg:col-span-12"}>
            {address ? (
              <address className="not-italic">
                {street ? <span className={`${styles.display} block text-[1.75rem] lg:text-[2.75rem]`}>{street}</span> : null}
                {rest ? <span className="mt-2 block text-[1.1875rem] font-medium">{rest}</span> : null}
              </address>
            ) : null}
            {directions ? <p className={`mt-4 max-w-[46ch] text-[1.0625rem] leading-[1.6] ${quiet}`}>{directions}</p> : null}
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-1">
              {routeHref ? (
                <li>
                  <TextLink href={routeHref}>Get directions</TextLink>
                </li>
              ) : null}
              {phone ? <li>{phoneHref ? <TextLink href={phoneHref}>{phone}</TextLink> : phone}</li> : null}
              {email ? (
                <li>
                  <TextLink href={`mailto:${email}`} className="break-all">
                    {email}
                  </TextLink>
                </li>
              ) : null}
              {whatsappHref ? (
                <li>
                  <TextLink href={whatsappHref}>WhatsApp</TextLink>
                </li>
              ) : null}
            </ul>
            <SocialLinks links={socials} className="mt-1 gap-x-8" />
          </div>
          {hours.length ? (
            <div className="lg:col-span-5">
              <h3 className="px-3 text-[1.1875rem] font-semibold">Opening hours</h3>
              <Hours days={hours} timezone={timezone} className="mt-3 text-[1.0625rem]" />
            </div>
          ) : null}
        </div>
      </div>

      {map || form ? (
        <div data-map={map} data-form={Boolean(form)} className={`${styles.desk} mt-14 lg:mt-20`}>
          {map ? (
            <div className={styles.map}>
              <iframe
                title={`Map showing ${address}`}
                src={mapEmbedUrl(address)}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          ) : null}
          {form ? (
            <div className={`${styles.formSheet} bg-[var(--cs-accent)] text-[var(--cs-on-accent)]`}>
              <h3 className={`${styles.display} text-[2rem] lg:text-[2.5rem]`}>{form.heading}</h3>
              {form.intro ? <p className="mt-3 max-w-[44ch] text-[1.0625rem] leading-[1.55]">{form.intro}</p> : null}
              <div className={`${styles.form} mt-7`}>
                <ContactForm slug={form.slug} demo={form.demo} />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
