import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Hours } from "./Hours";
import { SocialLinks, TextLink, container, h2, mono, type SocialLink } from "./parts";
import styles from "./exhibit.module.css";

/**
 * Visiting: the address set large like a gallery's front-desk sign, the
 * week's hours as a timetable, a greyscale map as the floor plan, then every
 * way to get in touch and the message form.
 */
export function Visit({
  heading,
  directions,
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
  address: string;
  showMap: boolean;
  hours: { weekday: number; label: string; text: string }[];
  timezone: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  whatsappHref: string | null;
  socials: SocialLink[];
  form: { slug: string; demo: boolean; heading: string; intro: string } | null;
}) {
  const routeHref = address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}` : "";
  const channels = [
    phone ? { label: "Phone", value: phone, href: phoneHref ?? "" } : null,
    email ? { label: "Email", value: email, href: `mailto:${email}` } : null,
    whatsappHref ? { label: "WhatsApp", value: "Send a message", href: whatsappHref } : null,
  ].filter((item): item is { label: string; value: string; href: string } => item !== null);

  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-[var(--ex-floor)] py-20 text-[var(--ex-on-floor)] md:py-28">
      <div className={`${container} grid gap-12 lg:grid-cols-12 lg:gap-x-6`}>
        <div className="lg:col-span-7">
          <h2 id="contact-title" className={h2}>
            {heading}
          </h2>
          {address ? (
            <address className="mt-10 max-w-[18ch] text-[clamp(1.75rem,1.2rem+1.9vw,2.75rem)] font-semibold not-italic leading-[1.08] tracking-[-0.025em] md:mt-14">
              {address}
            </address>
          ) : null}
          {directions ? <p className="mt-6 max-w-[48ch] text-[1.0625rem] leading-relaxed opacity-85">{directions}</p> : null}
          {routeHref ? (
            <TextLink href={routeHref} className="mt-3 text-[1.0625rem]">
              Get directions
            </TextLink>
          ) : null}

          {channels.length ? (
            <dl className="mt-10 grid gap-x-8 gap-y-5 sm:grid-cols-3">
              {channels.map((channel) => (
                <div key={channel.label}>
                  <dt className={`${mono} opacity-70`}>{channel.label}</dt>
                  <dd>
                    {channel.href ? (
                      <TextLink href={channel.href} className="break-all text-[1.0625rem]">
                        {channel.value}
                      </TextLink>
                    ) : (
                      <span className="text-[1.0625rem]">{channel.value}</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          <SocialLinks links={socials} className="mt-6" />
        </div>

        {hours.length ? (
          <div className="lg:col-span-4 lg:col-start-9">
            <h3 className={`${mono} opacity-70`}>Opening hours</h3>
            <Hours days={hours} timezone={timezone} className="mt-3 border-t border-[color-mix(in_srgb,currentColor_30%,transparent)] text-[1rem]" />
          </div>
        ) : null}
      </div>

      {showMap && address ? (
        <div className={`${container} mt-16 md:mt-20`}>
          <div className={`${styles.map} relative h-[22rem] overflow-hidden bg-[var(--ex-wall)] md:h-[28rem]`}>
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
        <div className={`${container} mt-16 grid gap-10 border-t border-[color-mix(in_srgb,currentColor_30%,transparent)] pt-14 md:mt-20 lg:grid-cols-12 lg:gap-x-6`}>
          <div className="lg:col-span-5">
            <h3 className="text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.025em]">{form.heading}</h3>
            {form.intro ? <p className="mt-4 max-w-[40ch] text-[1.0625rem] leading-relaxed opacity-85">{form.intro}</p> : null}
          </div>
          <div className={`${styles.form} lg:col-span-6 lg:col-start-7`}>
            <ContactForm slug={form.slug} demo={form.demo} />
          </div>
        </div>
      ) : null}
    </section>
  );
}
