/* eslint-disable @next/next/no-img-element -- logos have unknown proportions */
import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { logoSources } from "../logo";
import type { Day } from "./Hours";
import { Mark, SocialLinks, TextLink, container, studioInitials, type NavLink, type SocialLink } from "./parts";
import styles from "./kiln.module.css";

/**
 * The foot. Potters leave the foot of a piece unglazed and press their mark
 * into it, so the page ends in bare clay with the studio's own stamp.
 */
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
  policies,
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
  policies: string;
}) {
  return (
    <footer id="site-footer" className={`${styles.foot} ${styles.underGlaze} pb-10 pt-20`}>
      <div className={container}>
        <div className="grid gap-x-14 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {logo ? (
              <img {...logoSources(logo, 240)} alt={name} className="h-16 w-auto max-w-[240px] object-contain" />
            ) : (
              <div className="flex items-center gap-5">
                <Mark letters={studioInitials(name)} shape={0} className={styles.markSmall} />
                <p className={`${styles.display} text-[1.75rem] leading-tight`}>{name}</p>
              </div>
            )}
            {statement ? <p className="mt-6 max-w-[26rem] leading-relaxed">{statement}</p> : null}
            <SocialLinks links={socials} className="mt-3" />
          </div>
          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-3 lg:col-span-7">
            {address || phone || email ? (
              <div>
                <p className="mb-2 font-semibold">Visit</p>
                {address ? <address className="not-italic leading-relaxed">{address}</address> : null}
                <ul>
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
              </div>
            ) : null}
            {hours.length ? (
              <div>
                <p className="mb-2 font-semibold">Hours</p>
                <dl className="grid gap-1">
                  {hours.map((day) => (
                    <div key={day.weekday} className="flex justify-between gap-3">
                      <dt>{day.label.slice(0, 3)}</dt>
                      <dd className="whitespace-nowrap tabular-nums">{day.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
            {links.length ? (
              <nav aria-label="Footer">
                <p className="mb-1 font-semibold">On this page</p>
                <ul className="flex flex-wrap gap-x-6 sm:block">
                  {links.map((link) => (
                    <li key={link.href}>
                      <TextLink href={link.href}>{link.label}</TextLink>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </div>
        </div>

        <div className={`mt-14 flex flex-wrap items-start gap-x-8 border-t pt-4 text-[0.9375rem] ${styles.rule}`}>
          <p className="py-2.5">
            © {new Date().getFullYear()} {name}
          </p>
          {policies ? (
            <details className="max-w-[44rem]">
              <summary className={`${styles.link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>Studio policies</summary>
              <p className="whitespace-pre-line pb-4 leading-relaxed">{policies}</p>
            </details>
          ) : null}
          <TextLink href={`https://${PLATFORM_DOMAIN}/privacy`}>Privacy policy</TextLink>
          <TextLink href={`https://${PLATFORM_DOMAIN}/terms`}>Website terms</TextLink>
        </div>
      </div>
    </footer>
  );
}
