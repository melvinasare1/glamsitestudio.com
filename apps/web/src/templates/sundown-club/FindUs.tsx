import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Hours, OpenSign, type Day } from "./Hours";
import { Kicker, SocialLinks, TextLink, container, h2, quiet, type SocialLink } from "./parts";
import styles from "./sundown.module.css";

/**
 * Finding the studio: the lit "open today" sign, the street set large in the
 * sign face, how to get there and get in touch, and the week's hours, beside
 * a map framed like a pool-deck sign. The message form follows on a
 * pool-tile panel.
 */
export function FindUs({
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
  const channels = [
    phone ? { label: "Call", value: phone, href: phoneHref ?? "" } : null,
    email ? { label: "Email", value: email, href: `mailto:${email}` } : null,
    whatsappHref ? { label: "WhatsApp", value: "Send a message", href: whatsappHref } : null,
  ].filter((item): item is { label: string; value: string; href: string } => item !== null);
  const rest = street ? address.replace(street, "").replace(/^[,\s]+/, "") : address;
  const map = showMap && address;
  const rule = "border-dotted border-[color-mix(in_srgb,var(--sc-navy)_30%,transparent)]";

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t-2 border-[var(--sc-navy)] py-20 md:py-28">
      <div className={container}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-12">
          <div className={map ? "lg:col-span-5" : "lg:col-span-8"}>
            <Kicker className="bg-[var(--sc-persimmon)] text-[var(--sc-on-persimmon)]">Visit</Kicker>
            <h2 id="contact-title" className={`${h2} mt-5`}>
              {heading}
            </h2>
            {hours.length ? <OpenSign days={hours} timezone={timezone} className="mt-7" /> : null}
            {address ? (
              <address className="mt-8 not-italic">
                {street ? <span className={`${styles.sign} block text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)]`}>{street}</span> : null}
                {rest ? <span className="mt-2 block text-[1.125rem] font-medium">{rest}</span> : null}
              </address>
            ) : null}
            {directions ? <p className={`mt-4 max-w-[46ch] text-[1.0625rem] leading-relaxed ${quiet}`}>{directions}</p> : null}
            {routeHref ? <TextLink href={routeHref}>Get directions</TextLink> : null}

            {channels.length ? (
              <dl className={`mt-6 grid border-t-2 ${rule}`}>
                {channels.map((channel) => (
                  <div key={channel.label} className={`flex items-center justify-between gap-6 border-b-2 ${rule} py-1`}>
                    <dt className="text-[0.9375rem] font-semibold">{channel.label}</dt>
                    <dd className="min-w-0 text-right">
                      <TextLink href={channel.href} className="break-all">
                        {channel.value}
                      </TextLink>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <SocialLinks links={socials} className="mt-3" />

            {hours.length ? (
              <div className="mt-10">
                <h3 className={`${styles.sign} text-[1.5rem]`}>Opening hours</h3>
                <Hours days={hours} timezone={timezone} className="mt-3 text-[1.0625rem]" />
              </div>
            ) : null}
          </div>

          {map ? (
            <div className="lg:col-span-7">
              <div
                className={`${styles.map} relative h-[22rem] overflow-hidden rounded-[1.5rem] bg-[var(--sc-pool)] md:h-[30rem] lg:sticky lg:top-[calc(var(--header)+2rem)] lg:h-[min(44rem,calc(100svh-var(--header)-4rem))]`}
              >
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
        </div>

        {form ? (
          <div className={`${styles.tiles} mt-16 rounded-[1.5rem] border-2 border-[var(--sc-navy)] p-3 sm:p-5 md:mt-24`}>
            <div className="grid gap-8 rounded-[1rem] border-2 border-[var(--sc-navy)] bg-[var(--sc-chalk)] p-6 sm:p-10 lg:grid-cols-12 lg:gap-x-12">
              <div className="lg:col-span-5">
                <h3 className={`${styles.sign} text-[clamp(1.9rem,1.5rem+1.4vw,2.75rem)]`}>{form.heading}</h3>
                {form.intro ? <p className={`mt-3 max-w-[40ch] text-[1.0625rem] leading-relaxed ${quiet}`}>{form.intro}</p> : null}
              </div>
              <div className={`${styles.form} lg:col-span-7`}>
                <ContactForm slug={form.slug} demo={form.demo} />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
