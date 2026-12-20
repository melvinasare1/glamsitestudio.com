/* eslint-disable @next/next/no-img-element -- logos have unknown proportions */
import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { logoSources } from "../logo";
import { Button, SocialLinks, TextLink, container, type NavLink, type SocialLink } from "./parts";
import type { Day } from "./Hours";
import styles from "./sundown.module.css";

/**
 * The night after the sundown: the footer colour (deep navy by default) with
 * the name in big motel script, then the practical columns: where, when,
 * what's on the menu, and the small print.
 */
export function Footer({
  name,
  logo,
  statement,
  links,
  categories,
  address,
  phone,
  phoneHref,
  email,
  hours,
  socials,
  bookHref,
  bookLabel,
  policies,
}: {
  name: string;
  logo: string;
  statement: string;
  links: NavLink[];
  categories: NavLink[];
  address: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  hours: Day[];
  socials: SocialLink[];
  bookHref: string;
  bookLabel: string;
  policies: string;
}) {
  const label = "mb-3 text-[0.8125rem] font-bold uppercase tracking-[0.14em] opacity-80";
  const rule = "border-[color-mix(in_srgb,currentColor_22%,transparent)]";

  return (
    <footer id="site-footer" className="bg-[var(--sc-footer)] text-[var(--sc-on-footer)]">
      <div className={`${container} pb-10 pt-16 md:pt-20`}>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="min-w-0">
            {logo ? (
              <img {...logoSources(logo, 240)} alt={name} className="h-14 w-auto max-w-[240px] object-contain" />
            ) : (
              <p className={`${styles.script} break-words pb-2 text-[clamp(3rem,2rem+4vw,5.5rem)] text-[var(--sc-footer-mark)]`}>{name}</p>
            )}
            {statement ? <p className="mt-3 max-w-[44ch] text-[1.0625rem] leading-relaxed opacity-90">{statement}</p> : null}
          </div>
          <Button href={bookHref} tone="sun" className="!border-[var(--sc-on-footer)] !shadow-none">
            {bookLabel}
          </Button>
        </div>

        <div className={`mt-12 grid gap-10 border-t-2 ${rule} pt-10 sm:grid-cols-2 lg:grid-cols-4`}>
          {address || phone || email ? (
            <div>
              <p className={label}>Visit</p>
              {address ? <address className="not-italic leading-relaxed">{address}</address> : null}
              <ul className="mt-2">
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
              <dl className="grid gap-1">
                {hours.map((day) => (
                  <div key={day.weekday} className="flex justify-between gap-4">
                    <dt>{day.label.slice(0, 3)}</dt>
                    <dd className={`${styles.tabular} ${day.text === "Closed" ? "opacity-70" : ""}`}>{day.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {links.length || categories.length ? (
            <div>
              <p className={label}>{categories.length ? "On the menu" : "On this page"}</p>
              <ul>
                {(categories.length ? categories : links).map((link) => (
                  <li key={link.href}>
                    <TextLink href={link.href} className="!min-h-10">
                      {link.label}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            <p className={label}>Small print</p>
            <ul>
              {policies ? (
                <li>
                  <details>
                    <summary className={`${styles.link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>Studio policies</summary>
                    <p className="mt-2 max-w-[60ch] whitespace-pre-line leading-relaxed opacity-90">{policies}</p>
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

        <p className={`mt-12 border-t-2 ${rule} pt-6 text-[0.875rem] opacity-80`}>
          © {new Date().getFullYear()} {name}
        </p>
      </div>
    </footer>
  );
}
