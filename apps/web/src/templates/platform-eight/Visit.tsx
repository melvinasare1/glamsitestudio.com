import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Hours, type Day } from "./Hours";
import { Button, SocialLinks, TextLink, container, h2, quiet, type SocialLink } from "./parts";
import styles from "./platform.module.css";

/** The street sign: address large, how to get here, the week's hours, a map and a message form. */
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
  const route = address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}` : "";
  const rest = street ? address.replace(street, "").replace(/^[,\s]+/, "") : "";
  // With only a message form to show, the form is the section.
  const hasPlace = Boolean(address || directions || hours.length || phone || email || whatsappHref || socials.length);
  return (
    <section id="visit" aria-labelledby={hasPlace ? "visit-title" : "contact-title"}>
      {/* Without a form, "Ask us" links land on the contact details. */}
      {form ? null : <span id="contact" className="block scroll-mt-[var(--header)]" />}
      {hasPlace ? (
        <div className={`${styles.ink} py-16 md:py-24`}>
          <div className={container}>
            <h2 id="visit-title" className={h2}>
              {heading}
            </h2>
            <div className="mt-10 grid gap-x-16 gap-y-12 md:mt-14 lg:grid-cols-2">
              <div>
                {address ? (
                  <address className="not-italic">
                    <span className={`${styles.sign} block text-[clamp(1.75rem,1.2rem+2.2vw,3rem)] text-[var(--p8-signal-on-ink)]`}>{street || address}</span>
                    {rest ? <span className="mt-2 block text-[1.25rem]">{rest}</span> : null}
                  </address>
                ) : null}
                {directions ? <p className="mt-5 max-w-[34rem] text-[1.0625rem] leading-[1.65]">{directions}</p> : null}
                {route ? (
                  <div className="mt-6">
                    <Button href={route}>Get directions</Button>
                  </div>
                ) : null}
                <ul className="mt-8">
                  {phone && phoneHref ? (
                    <li>
                      <TextLink href={phoneHref} className="text-[1.25rem]">
                        {phone}
                      </TextLink>
                    </li>
                  ) : null}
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
                <div>
                  <h3 className="sr-only">Opening hours</h3>
                  <Hours days={hours} timezone={timezone} />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
      {showMap && address ? (
        <iframe
          title={`Map showing ${address}`}
          src={mapEmbedUrl(address)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-[20rem] w-full border-0 bg-[var(--p8-concrete)] md:h-[26rem]"
        />
      ) : null}
      {form ? (
        <div id="contact" className="scroll-mt-[var(--header)] bg-[var(--p8-enamel)] py-16 md:py-24">
          <div className={`${container} grid gap-x-12 gap-y-8 lg:grid-cols-12`}>
            <div className="lg:col-span-5">
              <h2 id="contact-title" className={h2}>
                {form.heading}
              </h2>
              {form.intro ? <p className={`mt-4 max-w-[30rem] text-[1.125rem] leading-[1.55] ${quiet}`}>{form.intro}</p> : null}
            </div>
            <div className={`${styles.form} lg:col-span-7`}>
              <ContactForm slug={form.slug} demo={form.demo} />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
