import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { SizeRun, type Day } from "./Hours";
import { SocialLinks, TextLink, container, h2, quiet, type SocialLink } from "./parts";
import styles from "./freshpair.module.css";

/** Where, when and how: the week as a size run across the page, then the address and contact details beside the map, then the message form. */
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
  hours: Day[];
  timezone: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  whatsappHref: string | null;
  socials: SocialLink[];
  form: { slug: string; demo: boolean; heading: string; intro: string } | null;
}) {
  const map = showMap && Boolean(address);
  const channels = [
    phone ? { label: "Call", value: phone, href: phoneHref } : null,
    email ? { label: "Email", value: email, href: `mailto:${email}` } : null,
    whatsappHref ? { label: "WhatsApp", value: "Send a message", href: whatsappHref } : null,
  ].filter((item): item is { label: string; value: string; href: string | null } => item !== null);

  return (
    <section id="contact" aria-labelledby="contact-title" className={`${styles.seamTop} py-20 md:py-28`}>
      <div className={container}>
        <h2 id="contact-title" className={h2}>
          {heading}
        </h2>
        {hours.length ? (
          <div className="mt-10 md:mt-14">
            <h3 className="mb-3 text-[1.0625rem] font-bold">Opening hours</h3>
            <SizeRun days={hours} timezone={timezone} />
          </div>
        ) : null}

        <div className="mt-12 grid gap-x-14 gap-y-10 md:mt-16 lg:grid-cols-12">
          <div className={map ? "lg:col-span-5" : "lg:col-span-8"}>
            {address ? (
              <>
                <address className="max-w-[24ch] text-[1.5rem] font-bold not-italic leading-snug">{address}</address>
                {directions ? <p className={`mt-3 max-w-[46ch] text-[1.0625rem] leading-relaxed ${quiet}`}>{directions}</p> : null}
                <TextLink href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`} className="mt-2">
                  Get directions
                </TextLink>
              </>
            ) : null}
            {channels.length ? (
              <dl className="mt-6">
                {channels.map((channel) => (
                  <div key={channel.label} className={styles.channel}>
                    <dt className="font-semibold">{channel.label}</dt>
                    <dd className="min-w-0 break-words text-right">{channel.href ? <TextLink href={channel.href}>{channel.value}</TextLink> : channel.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <SocialLinks links={socials} className="mt-4" />
          </div>
          {map ? (
            <div className={`${styles.map} lg:col-span-7`}>
              <iframe title={`Map showing ${address}`} src={mapEmbedUrl(address)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 h-full w-full border-0" />
            </div>
          ) : null}
        </div>

        {form ? (
          <div className={`${styles.formPanel} mt-14 grid gap-x-14 gap-y-7 md:mt-20 lg:grid-cols-12`}>
            <div className="lg:col-span-5">
              <h3 className={`${styles.mold} text-[1.625rem] leading-[1.15] md:text-[2rem]`}>{form.heading}</h3>
              {form.intro ? <p className="mt-4 max-w-[40ch] text-[1.0625rem] leading-relaxed">{form.intro}</p> : null}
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
