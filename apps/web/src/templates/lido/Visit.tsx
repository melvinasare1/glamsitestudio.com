import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Hours } from "./Hours";
import { SocialLinks, TextLink, container, h2, quiet, type SocialLink } from "./parts";
import styles from "./lido.module.css";

/**
 * Finding the salon, on cream: the street set large in the serif, how to
 * get there, how to get in touch and the week's hours down one side, a
 * warm-toned map filling the other; then, under a hairline, the message
 * form.
 */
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
    phone ? { label: "Call", value: phone, href: phoneHref ?? "" } : null,
    email ? { label: "Email", value: email, href: `mailto:${email}` } : null,
    whatsappHref ? { label: "WhatsApp", value: "Send a message", href: whatsappHref } : null,
  ].filter((item): item is { label: string; value: string; href: string } => item !== null);
  const rest = street ? address.replace(street, "").replace(/^[,\s]+/, "") : address;
  const map = showMap && address;
  const rule = "border-[color-mix(in_srgb,var(--lido-ink)_14%,transparent)]";

  return (
    <section id="contact" aria-labelledby="contact-title">
      <div className={`${container} border-t ${rule} ${form ? "pt-20 md:pt-28" : "py-20 md:py-28"}`}>
        <div className={`grid gap-12 lg:grid-cols-12 lg:gap-x-10 ${form ? "pb-16 md:pb-24" : ""}`}>
          <div className={map ? "lg:col-span-5" : "lg:col-span-7"}>
            <h2 id="contact-title" className={h2}>
              {heading}
            </h2>
            {address ? (
              <address className="mt-8 not-italic">
                {street ? <span className={`${styles.serif} block text-[1.75rem]`}>{street}</span> : null}
                <span className={`mt-1 block text-[1.0625rem] ${quiet}`}>{rest}</span>
              </address>
            ) : null}
            {directions ? <p className={`mt-5 max-w-[46ch] text-[1.0625rem] leading-relaxed ${quiet}`}>{directions}</p> : null}
            {routeHref ? <TextLink href={routeHref}>Get directions</TextLink> : null}

            {channels.length ? (
              <dl className={`mt-8 grid border-t ${rule}`}>
                {channels.map((channel) => (
                  <div key={channel.label} className={`flex items-center justify-between gap-6 border-b ${rule} py-1`}>
                    <dt className={`text-[0.9375rem] ${quiet}`}>{channel.label}</dt>
                    <dd>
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
                <h3 className={`${styles.serif} text-[1.5rem]`}>Opening hours</h3>
                <Hours days={hours} timezone={timezone} className={`mt-3 border-t ${rule} text-[1rem]`} />
              </div>
            ) : null}
          </div>

          {map ? (
            <div className="lg:col-span-7">
              <div className={`${styles.map} relative h-[22rem] overflow-hidden rounded-[4px] bg-[var(--lido-sage)] md:h-[30rem] lg:sticky lg:top-[calc(var(--header)+2rem)] lg:h-[min(44rem,calc(100svh-var(--header)-4rem))]`}>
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
      </div>

      {form ? (
        <div className={`${container} pb-20 md:pb-28`}>
          <div className={`grid gap-10 border-t ${rule} pt-14 md:pt-20 lg:grid-cols-12 lg:gap-x-10`}>
            <div className="lg:col-span-5">
              <h3 className={`${styles.serif} text-[clamp(1.9rem,1.5rem+1.4vw,2.6rem)]`}>{form.heading}</h3>
              {form.intro ? <p className={`mt-3 max-w-[40ch] text-[1.0625rem] leading-relaxed ${quiet}`}>{form.intro}</p> : null}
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
