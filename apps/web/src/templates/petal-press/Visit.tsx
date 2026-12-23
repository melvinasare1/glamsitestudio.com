import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Hours, type Day } from "./Hours";
import { CutEdge } from "./Print";
import { LEAF } from "./look";
import { SocialLinks, TextLink, container, h2, type SocialLink } from "./parts";
import styles from "./petal.module.css";

/** Where the studio is, when it's open, how to reach it, and a message form on its own sheet of paper. */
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
  const rest = street ? address.replace(street, "").replace(/^[,\s]+/, "") : address;
  const map = showMap && Boolean(address);
  const label = `${styles.block} text-[1.75rem]`;

  return (
    <section id="contact" aria-labelledby="contact-title" className={`${styles.ground} ${styles.leafSection} relative py-20 md:py-28`}>
      <CutEdge color={LEAF} />
      <div className={container}>
        <h2 id="contact-title" className={h2}>
          {heading}
        </h2>
        <div className="mt-10 grid gap-x-14 gap-y-10 md:mt-14 lg:grid-cols-12">
          <div className={`grid content-start gap-x-14 gap-y-10 ${map ? "lg:col-span-5" : "sm:grid-cols-2 lg:col-span-12"}`}>
            {address ? (
              <div>
                <h3 className={label}>{street || "Address"}</h3>
                <address className="mt-1 text-[1.125rem] not-italic leading-relaxed">{rest}</address>
                {directions ? <p className="mt-2 max-w-[44ch] text-[1.0625rem] leading-relaxed">{directions}</p> : null}
                <TextLink href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`}>Get directions</TextLink>
              </div>
            ) : null}
            {hours.length ? (
              <div>
                <h3 className={label}>Opening hours</h3>
                <Hours days={hours} timezone={timezone} className="mt-2 max-w-[24rem] text-[1.0625rem]" />
              </div>
            ) : null}
            {phone || email || whatsappHref || socials.length ? (
              <div>
                <h3 className={label}>Get in touch</h3>
                <ul className="mt-1">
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
                      <TextLink href={whatsappHref}>Message us on WhatsApp</TextLink>
                    </li>
                  ) : null}
                </ul>
                <SocialLinks links={socials} />
              </div>
            ) : null}
          </div>
          {map ? (
            <div className="relative h-[22rem] bg-[var(--pp-sheet)] lg:col-span-7 lg:h-auto lg:min-h-[32rem]">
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
        {form ? (
          <div className={`${styles.formSheet} mt-14 grid gap-x-14 gap-y-8 p-6 sm:p-10 md:mt-20 lg:grid-cols-12 lg:p-14`}>
            <div className="lg:col-span-5">
              <h3 className={`${styles.block} text-[clamp(2.25rem,1.8rem+1.8vw,3.5rem)]`}>{form.heading}</h3>
              {form.intro ? <p className="mt-3 max-w-[40ch] text-[1.0625rem] leading-relaxed">{form.intro}</p> : null}
            </div>
            <div className={`${styles.form} lg:col-span-7`}>
              <ContactForm slug={form.slug} demo={form.demo} />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
