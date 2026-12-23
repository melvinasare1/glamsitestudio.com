import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Hours, TodayLamp, type Day } from "./Hours";
import { SocialLinks, TextLink, container, h2, quiet, type SocialLink } from "./parts";
import styles from "./sideb.module.css";

/** Where, when and how to reach the salon, then the map, then a message form. */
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
  const reach = phone || email || whatsappHref || socials.length;

  return (
    <section id="contact" aria-labelledby="contact-title" className={`${styles.paper} pb-20 pt-4 md:pb-32`}>
      <div className={container}>
        <h2 id="contact-title" className={h2}>
          {heading}
        </h2>
        <div className="mt-10 grid gap-12 md:mt-16 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {address ? (
              <address className="not-italic">
                {street ? <span className={`${styles.display} ${styles.street}`}>{street}</span> : null}
                {rest ? <span className="mt-2 block text-[1.25rem] font-medium">{rest}</span> : null}
              </address>
            ) : null}
            {directions ? <p className={`mt-5 max-w-[34rem] text-[1.0625rem] leading-[1.65] ${quiet}`}>{directions}</p> : null}
            {routeHref ? <TextLink href={routeHref}>Get directions</TextLink> : null}
            {reach ? (
              <div className="mt-8 text-[1.125rem]">
                {phone ? (
                  <p>{phoneHref ? <TextLink href={phoneHref}>{phone}</TextLink> : phone}</p>
                ) : null}
                {email ? (
                  <p>
                    <TextLink href={`mailto:${email}`} className="break-all">
                      {email}
                    </TextLink>
                  </p>
                ) : null}
                {whatsappHref ? (
                  <p>
                    <TextLink href={whatsappHref}>Message us on WhatsApp</TextLink>
                  </p>
                ) : null}
                <SocialLinks links={socials} />
              </div>
            ) : null}
          </div>
          {hours.length ? (
            <div className="lg:col-span-5">
              <TodayLamp days={hours} timezone={timezone} className="mb-4 !text-[1.125rem]" />
              <Hours days={hours} timezone={timezone} />
            </div>
          ) : null}
        </div>
      </div>

      {showMap && address ? (
        <div className={`${container} mt-14 md:mt-20`}>
          <div className={styles.map}>
            <iframe
              title={`Map showing ${address}`}
              src={mapEmbedUrl(address)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>
        </div>
      ) : null}

      {form ? (
        <div className={`${container} mt-16 grid gap-8 md:mt-24 lg:grid-cols-12 lg:gap-x-12`}>
          <div className="lg:col-span-5">
            <h3 className={`${styles.display} ${styles.h3}`}>{form.heading}</h3>
            {form.intro ? <p className={`mt-4 max-w-[26rem] text-[1.0625rem] leading-[1.65] ${quiet}`}>{form.intro}</p> : null}
          </div>
          <div className={`${styles.form} lg:col-span-7`}>
            <ContactForm slug={form.slug} demo={form.demo} />
          </div>
        </div>
      ) : null}
    </section>
  );
}
