import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Showtimes, type Day } from "./Showtimes";
import { FrameMarks, Slug, SocialLinks, TextLink, container, h2, quiet, type SocialLink } from "./parts";
import styles from "./takeone.module.css";

/**
 * The location scene: exterior, the salon's own street. The week runs across
 * as showtimes, then address and contact beside a framed map, then the
 * message form on bright paper.
 */
export function Location({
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
    phone ? { label: "Call", value: phone, href: phoneHref } : null,
    email ? { label: "Email", value: email, href: `mailto:${email}` } : null,
    whatsappHref ? { label: "WhatsApp", value: "Send a message", href: whatsappHref } : null,
  ].filter((item): item is { label: string; value: string; href: string | null } => item !== null);
  const rest = street ? address.replace(street, "").replace(/^[,\s]+/, "") : address;
  const map = showMap && address;
  const details = Boolean(address || directions || channels.length || socials.length);

  return (
    <section id="contact" aria-labelledby="contact-title" className={`${styles.room} py-20 md:py-28`}>
      <div className={container}>
        <Slug>{street ? `Ext. ${street.replace(/^\d+[a-z]?\s+/i, "")} — Day` : "Ext. The salon — Day"}</Slug>
        <h2 id="contact-title" className={`${h2} mt-4`}>
          {heading}
        </h2>
        {hours.length ? <Showtimes days={hours} timezone={timezone} /> : null}

        {details || map ? (
          <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-12 lg:gap-x-12">
            {details ? (
              <div className={map ? "lg:col-span-5" : "lg:col-span-7"}>
                {address ? (
                  <address className="not-italic">
                    {street ? <span className={`${styles.title} ${styles.h3} block`}>{street}</span> : null}
                    {rest ? <span className="mt-2 block text-[1.125rem]">{rest}</span> : null}
                  </address>
                ) : null}
                {directions ? <p className={`mt-4 max-w-[46ch] whitespace-pre-line text-[1.0625rem] leading-[1.65] ${quiet}`}>{directions}</p> : null}
                {routeHref ? <TextLink href={routeHref}>Get directions</TextLink> : null}
                {channels.length ? (
                  <dl className="mt-6">
                    {channels.map((channel) => (
                      <div key={channel.label} className={`${styles.rule} flex min-h-14 items-center justify-between gap-6`}>
                        <dt className="font-medium">{channel.label}</dt>
                        <dd className="min-w-0 break-words text-right">{channel.href ? <TextLink href={channel.href}>{channel.value}</TextLink> : channel.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                <SocialLinks links={socials} className="mt-3" />
              </div>
            ) : null}
            {map ? (
              <div className="relative h-[20rem] overflow-hidden bg-[var(--to-curtain)] md:h-[28rem] lg:col-span-7 lg:h-auto lg:min-h-[28rem]">
                <iframe title={`Map showing ${address}`} src={mapEmbedUrl(address)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 h-full w-full border-0" />
              </div>
            ) : null}
          </div>
        ) : null}

        {form ? (
          <div className={`${styles.set} relative mt-14 grid gap-8 px-6 py-12 sm:p-12 md:mt-20 lg:grid-cols-12 lg:gap-x-12 lg:p-16`}>
            <FrameMarks />
            <div className="lg:col-span-5">
              <h3 className={`${styles.title} ${styles.h3}`}>{form.heading}</h3>
              {form.intro ? <p className={`mt-4 max-w-[38ch] text-[1.0625rem] leading-[1.65] ${quiet}`}>{form.intro}</p> : null}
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
