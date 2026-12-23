/* eslint-disable @next/next/no-img-element -- logos have unknown proportions */
import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { logoSources } from "../logo";
import type { Person } from "./Credits";
import type { Day } from "./Showtimes";
import { SocialLinks, TextLink, type NavLink, type SocialLink } from "./parts";
import styles from "./takeone.module.css";

/**
 * The footer is a film poster's billing block: the name, then the salon's
 * real people and roles in tall squeezed capitals, then the practical lines.
 */
export function EndCredits({
  name,
  logo,
  statement,
  people,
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
  people: Person[];
  links: NavLink[];
  address: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  hours: Day[];
  socials: SocialLink[];
  policies: string;
}) {
  const label = "mb-2 font-semibold";
  return (
    <footer id="site-footer" className={styles.footer}>
      <div className="mx-auto w-full max-w-[1400px] px-5 pb-10 pt-16 sm:px-8 md:pt-24 lg:px-12">
        <div className="text-center">
          {logo ? (
            <img {...logoSources(logo, 240)} alt={name} className="mx-auto h-16 w-auto max-w-[240px] object-contain" />
          ) : (
            <p className={`${styles.title} ${styles.footerName}`}>{name}</p>
          )}
          {people.length ? (
            <p className={styles.billing}>
              {people.map((person) => (
                <span key={person.id}>
                  {person.role ? <small>{person.role} </small> : null}
                  {person.name}{" "}
                </span>
              ))}
            </p>
          ) : null}
          {statement ? <p className="mx-auto mt-6 max-w-[52ch] text-pretty leading-relaxed opacity-85">{statement}</p> : null}
        </div>

        <div className={`${styles.footerCols} mt-14 text-[1rem]`}>
          {address || phone || email || socials.length ? (
            <div>
              <p className={label}>Find us</p>
              {address ? <address className="max-w-[26ch] not-italic leading-relaxed opacity-85">{address}</address> : null}
              {phone && phoneHref ? (
                <div>
                  <TextLink href={phoneHref}>{phone}</TextLink>
                </div>
              ) : null}
              {email ? (
                <div>
                  <TextLink href={`mailto:${email}`} className="break-all">
                    {email}
                  </TextLink>
                </div>
              ) : null}
              <SocialLinks links={socials} />
            </div>
          ) : null}
          {hours.length ? (
            <div>
              <p className={label}>Hours</p>
              <dl className="grid max-w-[15rem] gap-1 opacity-85">
                {hours.map((day) => (
                  <div key={day.weekday} className="flex justify-between gap-4 tabular-nums">
                    <dt>{day.label.slice(0, 3)}</dt>
                    <dd>{day.text}</dd>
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
            <p className={label}>Fine print</p>
            {policies ? (
              <details>
                <summary className={`${styles.link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>Salon policies</summary>
                <p className="mt-1 max-w-[52ch] whitespace-pre-line pb-3 leading-relaxed opacity-85">{policies}</p>
              </details>
            ) : null}
            <div>
              <TextLink href={`https://${PLATFORM_DOMAIN}/privacy`}>Privacy policy</TextLink>
            </div>
            <div>
              <TextLink href={`https://${PLATFORM_DOMAIN}/terms`}>Website terms</TextLink>
            </div>
          </div>
        </div>
        <p className="mt-12 text-center text-[0.9375rem] opacity-80">
          © {new Date().getFullYear()} {name}
        </p>
      </div>
    </footer>
  );
}
