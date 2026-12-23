import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Hours, type Day } from "./Hours";
import { SocialLinks, TextLink, container, type SocialLink } from "./parts";
import styles from "./kiln.module.css";

/** Where the studio is, when it's open and how to reach it, then the map beside the message form. */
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
  const map = Boolean(showMap && address);

  return (
    <section id="contact" aria-labelledby="contact-title" className={`${styles.clay} ${styles.underGlaze} py-20 md:py-28 lg:py-32`}>
      <div className={container}>
        <h2 id="contact-title" className={`${styles.display} ${styles.h2}`}>
          {heading}
        </h2>
        <div className="mt-10 grid gap-x-14 gap-y-12 md:grid-cols-2 lg:mt-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {address ? (
              <address className="not-italic">
                {street ? <span className={`${styles.display} block text-[clamp(1.625rem,1.3rem+1.3vw,2.375rem)] leading-tight`}>{street}</span> : null}
                {rest ? <span className="mt-1 block text-[1.1875rem]">{rest}</span> : null}
              </address>
            ) : null}
            {directions ? <p className="mt-4 max-w-[34rem] text-[1.0625rem] leading-relaxed">{directions}</p> : null}
            <ul className="mt-4">
              {routeHref ? (
                <li>
                  <TextLink href={routeHref}>Get directions</TextLink>
                </li>
              ) : null}
              {phone ? <li>{phoneHref ? <TextLink href={phoneHref}>Call {phone}</TextLink> : phone}</li> : null}
              {email ? (
                <li>
                  <TextLink href={`mailto:${email}`} className="break-all">
                    {email}
                  </TextLink>
                </li>
              ) : null}
              {whatsappHref ? (
                <li>
                  <TextLink href={whatsappHref}>Message us on WhatsApp</TextLink>
                </li>
              ) : null}
            </ul>
            <SocialLinks links={socials} />
          </div>
          {hours.length ? (
            <div className="lg:col-span-5">
              <h3 className="sr-only">Opening hours</h3>
              <Hours days={hours} timezone={timezone} className="text-[1.125rem]" />
            </div>
          ) : null}
        </div>

        {map || form ? (
          <div className={`mt-14 grid gap-x-14 gap-y-12 lg:mt-20 ${map && form ? "lg:grid-cols-2" : ""}`}>
            {form ? (
              <div className="lg:order-2">
                <h3 className={`${styles.display} text-[clamp(1.75rem,1.4rem+1.3vw,2.5rem)] leading-tight`}>{form.heading}</h3>
                {form.intro ? <p className="mt-3 max-w-[32rem] text-[1.0625rem] leading-relaxed">{form.intro}</p> : null}
                <div className={`${styles.form} mt-7 max-w-[40rem]`}>
                  <ContactForm slug={form.slug} demo={form.demo} />
                </div>
              </div>
            ) : null}
            {map ? (
              <div className={`${styles.piece} relative h-[22rem] overflow-hidden bg-[var(--sk-terracotta)] lg:h-auto lg:min-h-[30rem]`}>
                <iframe
                  title={`Map showing ${address}`}
                  src={mapEmbedUrl(address)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 h-full w-full border-0"
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
