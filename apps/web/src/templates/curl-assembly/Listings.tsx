import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Hours } from "./Hours";
import { DepartmentHead, SocialLinks, TextLink, container, quiet, type Department, type SocialLink } from "./parts";
import styles from "./ca.module.css";

/**
 * Visit and contact as a listings page: three boxed columns (where, when,
 * how to reach us) like a city guide's listing, the map printed in
 * greyscale underneath, then the letters-to-us form.
 */
export function Listings({
  department,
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
  department: Department;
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
  ].filter((item): item is { label: string; value: string; href: string } => item !== null && Boolean(item.href));
  const rest = street ? address.replace(street, "").replace(/^[,\s]+/, "") : address;
  const map = showMap && address;
  const boxes = [address ? "where" : null, hours.length ? "when" : null, channels.length || socials.length ? "reach" : null].filter(Boolean);
  const cols = boxes.length >= 3 ? "lg:grid-cols-3" : boxes.length === 2 ? "md:grid-cols-2" : "";
  const box = "border-t-2 border-[var(--ca-ink)] pt-4";

  return (
    <section id={department.id} aria-labelledby="contact-title" className="py-16 md:py-28">
      <div className={container}>
        <DepartmentHead department={department.department} number={department.number} title={heading} titleId="contact-title" />

        {boxes.length ? (
          <div className={`mt-10 grid gap-x-10 gap-y-12 md:mt-14 ${cols}`}>
            {address ? (
              <div className={box}>
                <h3 className={styles.kicker}>Where</h3>
                <address className="mt-3 not-italic">
                  {street ? <span className={`${styles.display} ${styles.upper} block text-[2.25rem] !font-extrabold`}>{street}</span> : null}
                  <span className={`${styles.text} mt-1 block text-[1.125rem]`}>{rest}</span>
                </address>
                {directions ? <p className={`${styles.text} mt-4 max-w-[44ch] text-[1.0625rem] italic leading-relaxed ${quiet}`}>{directions}</p> : null}
                {routeHref ? <TextLink href={routeHref}>Get directions</TextLink> : null}
              </div>
            ) : null}

            {hours.length ? (
              <div className={box}>
                <h3 className={styles.kicker}>When</h3>
                <Hours days={hours} timezone={timezone} className={`${styles.text} mt-2 text-[1.0625rem]`} />
              </div>
            ) : null}

            {channels.length || socials.length ? (
              <div className={box}>
                <h3 className={styles.kicker}>Reach us</h3>
                {channels.length ? (
                  <dl className="mt-2">
                    {channels.map((channel) => (
                      <div key={channel.label} className={`flex items-center justify-between gap-6 border-b ${styles.rule} py-1`}>
                        <dt className={`${styles.text} text-[1rem] italic ${quiet}`}>{channel.label}</dt>
                        <dd className={styles.text}>
                          <TextLink href={channel.href} className="break-all">
                            {channel.value}
                          </TextLink>
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                <SocialLinks links={socials} className={`${styles.text} mt-3`} />
              </div>
            ) : null}
          </div>
        ) : null}

        {map ? (
          <div className={`${styles.map} relative mt-12 h-[20rem] border-2 border-[var(--ca-ink)] bg-[color-mix(in_srgb,var(--ca-ink)_8%,var(--ca-paper))] md:h-[28rem]`}>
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
          <div className="mt-16 grid gap-10 border-t-2 border-[var(--ca-ink)] pt-10 md:mt-24 md:pt-14 lg:grid-cols-12 lg:gap-x-12">
            <div className="lg:col-span-5">
              <h3 className={`${styles.display} ${styles.upper} text-[clamp(2.25rem,1.7rem+2vw,3.5rem)]`}>{form.heading}</h3>
              {form.intro ? <p className={`${styles.text} mt-3 max-w-[42ch] text-[1.1875rem] italic leading-relaxed`}>{form.intro}</p> : null}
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
