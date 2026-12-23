/* eslint-disable @next/next/no-img-element -- logos have unknown proportions */
import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { logoSources } from "../logo";
import { Button, SocialLinks, TextLink, container, type NavLink, type SocialLink } from "./parts";
import type { Day } from "./Hours";
import { buttonOn } from "./pigment";
import styles from "./study.module.css";

/** The practical end of the page, under a strip of every pigment and the mixes between them. */
export function Footer({
  name,
  logo,
  statement,
  links,
  address,
  phone,
  phoneHref,
  email,
  hours,
  socials,
  bookHref,
  bookLabel,
  policies,
  strip,
  ground,
}: {
  name: string;
  logo: string;
  statement: string;
  links: NavLink[];
  address: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  hours: Day[];
  socials: SocialLink[];
  bookHref: string;
  bookLabel: string;
  policies: string;
  strip: string[];
  ground: string;
}) {
  const label = "mb-2 text-[1.0625rem] font-semibold";
  return (
    <footer id="site-footer" className="bg-[var(--cs-footer)] text-[var(--cs-on-footer)]">
      <div aria-hidden className="flex h-5">
        {strip.map((color, index) => (
          <span key={index} className={index % 2 ? "flex-1" : "flex-[4]"} style={{ background: color }} />
        ))}
      </div>
      <div className={`${container} pb-10 pt-14 lg:pt-20`}>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="min-w-0">
            {logo ? (
              <img {...logoSources(logo, 240)} alt={name} className="h-14 w-auto max-w-[240px] object-contain" />
            ) : (
              <p className={`${styles.display} break-words text-[clamp(2.25rem,1.4rem+4vw,5rem)]`}>{name}</p>
            )}
            {statement ? <p className="mt-4 max-w-[46ch] text-[1.0625rem] leading-relaxed">{statement}</p> : null}
          </div>
          <Button href={bookHref} tone={buttonOn(ground)}>
            {bookLabel}
          </Button>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {address || phone || email ? (
            <div>
              <p className={label}>Visit</p>
              {address ? <address className="max-w-[24ch] not-italic leading-relaxed">{address}</address> : null}
              <ul className="mt-1">
                {phone && phoneHref ? (
                  <li>
                    <TextLink href={phoneHref}>{phone}</TextLink>
                  </li>
                ) : null}
                {email ? (
                  <li>
                    <TextLink href={`mailto:${email}`} className="break-all">
                      {email}
                    </TextLink>
                  </li>
                ) : null}
              </ul>
              <SocialLinks links={socials} />
            </div>
          ) : null}

          {hours.length ? (
            <div>
              <p className={label}>Hours</p>
              <dl className="grid max-w-[18rem] gap-1.5">
                {hours.map((day) => (
                  <div key={day.weekday} className="flex justify-between gap-4">
                    <dt>{day.label.slice(0, 3)}</dt>
                    <dd className={styles.tabular}>{day.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {links.length ? (
            <div>
              <p className={label}>On this page</p>
              <ul>
                {links.map((link) => (
                  <li key={link.href}>
                    <TextLink href={link.href}>{link.label}</TextLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            <p className={label}>Good to know</p>
            <ul>
              {policies ? (
                <li>
                  <details>
                    <summary className={`${styles.link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>Salon policies</summary>
                    <p className="mt-2 max-w-[60ch] whitespace-pre-line leading-relaxed">{policies}</p>
                  </details>
                </li>
              ) : null}
              <li>
                <TextLink href={`https://${PLATFORM_DOMAIN}/privacy`}>Privacy policy</TextLink>
              </li>
              <li>
                <TextLink href={`https://${PLATFORM_DOMAIN}/terms`}>Website terms</TextLink>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-14 text-[0.9375rem]">
          © {new Date().getFullYear()} {name}
        </p>
      </div>
    </footer>
  );
}
