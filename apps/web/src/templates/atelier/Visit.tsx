import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "../ContactForm";
import { mapEmbedUrl } from "../shared";
import { Hours } from "./Hours";
import { SocialLinks, TextLink, container, h2, label, type SocialLink } from "./parts";
import styles from "./atelier.module.css";

/**
 * Everything needed to plan a visit in one place: address and directions,
 * hours with today marked, ways to get in touch, and a map. The message
 * form sits underneath when the owner has it switched on.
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
  const directionsHref = address
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`
    : null;
  const contacts = [
    phoneHref && { href: phoneHref, icon: Phone, text: phone, name: "Call" },
    whatsappHref && {
      href: whatsappHref,
      icon: MessageCircle,
      text: "WhatsApp us",
      name: "WhatsApp",
      external: true,
    },
    email && {
      href: `mailto:${email}`,
      icon: Mail,
      text: email,
      name: "Email",
    },
  ].filter(Boolean) as {
    href: string;
    icon: typeof Phone;
    text: string;
    name: string;
    external?: boolean;
  }[];

  return (
    <section id="contact" aria-labelledby="visit-title" className="bg-[var(--at-paper)] pb-20 md:pb-28">
      <div className={container}>
        <div className="border-t border-[var(--at-rule)] pt-16 md:pt-20">
          <h2 id="visit-title" className={h2}>
            {heading}
          </h2>

          <div className="mt-10 grid gap-12 md:mt-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-4">
              {address ? (
                <address className="flex gap-3 not-italic">
                  <MapPin className="mt-1.5 size-5 shrink-0 text-[var(--at-brand-text)]" aria-hidden />
                  <span className="font-[family-name:var(--at-heading)] text-[1.5rem] leading-[1.25] [font-stretch:var(--at-heading-stretch)]">
                    {address}
                  </span>
                </address>
              ) : null}
              {directions ? (
                <p className="mt-4 max-w-[40ch] leading-relaxed text-[color-mix(in_srgb,var(--at-ink)_80%,transparent)]">
                  {directions}
                </p>
              ) : null}
              {directionsHref ? (
                <TextLink href={directionsHref} className="mt-2">
                  Get directions
                </TextLink>
              ) : null}

              {contacts.length ? (
                <ul className="mt-8 border-t border-[var(--at-rule)]">
                  {contacts.map((item) => (
                    <li key={item.name} className="border-b border-[var(--at-rule)]">
                      <a
                        href={item.href}
                        {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="group flex min-h-14 items-center gap-3"
                      >
                        <item.icon className="size-[18px] shrink-0 text-[var(--at-brand-text)]" aria-hidden />
                        <span className={`${label} w-20 shrink-0 opacity-60 sm:w-24`}>{item.name}</span>
                        <span className="min-w-0 truncate underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">
                          {item.text}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
              <SocialLinks links={socials} className="-ml-3 mt-5" />
            </div>

            {hours.length ? (
              <div className="min-w-0 lg:col-span-4">
                <h3 className={`${label} mb-3`}>Opening hours</h3>
                <Hours days={hours} timezone={timezone} className="border-t border-[var(--at-rule)]" />
              </div>
            ) : null}

            {showMap && address ? (
              <div className="relative aspect-[4/3] overflow-hidden bg-[var(--at-clay)] md:col-span-2 lg:col-span-4 lg:aspect-auto lg:min-h-[420px]">
                <iframe
                  title={`Map showing ${address}`}
                  src={mapEmbedUrl(address)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 h-full w-full border-0 grayscale-[0.6] contrast-[1.05]"
                />
              </div>
            ) : null}
          </div>

          {form ? (
            <div className="mt-16 grid gap-8 border-t border-[var(--at-rule)] pt-12 md:mt-20 lg:grid-cols-12 lg:gap-10">
              <div className="min-w-0 lg:col-span-4">
                <h3 className="font-[family-name:var(--at-heading)] text-[2rem] leading-[1.05] [font-stretch:var(--at-heading-stretch)]">
                  {form.heading}
                </h3>
                {form.intro ? <p className="mt-4 max-w-[40ch] leading-relaxed opacity-80">{form.intro}</p> : null}
              </div>
              <div className={`${styles.form} lg:col-span-8`}>
                <ContactForm slug={form.slug} demo={form.demo} />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
