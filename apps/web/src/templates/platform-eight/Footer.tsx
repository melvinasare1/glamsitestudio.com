/* eslint-disable @next/next/no-img-element -- logos have unknown proportions */
import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { logoSources } from "../logo";
import { Marker, SocialLinks, TextLink, container, type Line, type NavLink, type SocialLink } from "./parts";
import styles from "./platform.module.css";

/** Every line ends here: the stripes run the full width, then name, services, contact and small print. */
export function Footer({
  name,
  logo,
  statement,
  lines,
  links,
  address,
  phone,
  phoneHref,
  email,
  socials,
  policies,
}: {
  name: string;
  logo: string;
  statement: string;
  lines: Line[];
  links: NavLink[];
  address: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  socials: SocialLink[];
  policies: string;
}) {
  return (
    <footer className="bg-[var(--p8-footer)] text-[var(--p8-on-footer)]">
      {lines.length ? (
        <div aria-hidden className="grid gap-1.5 bg-[var(--p8-enamel)] py-1.5">
          {lines.map((line) => (
            <span key={line.id} className="h-2 md:h-3" style={{ background: line.color }} />
          ))}
        </div>
      ) : null}
      <div className={`${container} grid gap-x-12 gap-y-10 pb-10 pt-14 md:grid-cols-2 md:pt-20 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          {logo ? (
            <img {...logoSources(logo, 240)} alt={name} className="h-14 w-auto max-w-[240px] object-contain" />
          ) : (
            <p className={`${styles.sign} text-[clamp(2rem,1.5rem+1.6vw,3rem)]`}>{name}</p>
          )}
          {statement ? <p className="mt-4 max-w-[40ch] leading-[1.6]">{statement}</p> : null}
        </div>
        <ul className="lg:col-span-3">
          {(lines.length ? lines.map((line) => ({ href: `#services-${line.id}`, label: line.name, line })) : links.map((link) => ({ ...link, line: null }))).map((item) => (
            <li key={item.href}>
              <a href={item.href} className={styles.personLine}>
                {item.line ? <Marker line={item.line} className={styles.markerSmall} /> : null}
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="md:col-span-2 lg:col-span-4">
          {address ? <address className="not-italic leading-[1.6]">{address}</address> : null}
          <ul>
            {phone && phoneHref ? (
              <li>
                <TextLink href={phoneHref}>{phone}</TextLink>
              </li>
            ) : null}
            {email ? (
              <li>
                <TextLink href={`mailto:${email}`} className="break-all">{email}</TextLink>
              </li>
            ) : null}
          </ul>
          <SocialLinks links={socials} />
        </div>
        <div className={`${styles.small} md:col-span-2 lg:col-span-12`}>
          {policies ? (
            <details>
              <summary className={`${styles.link} cursor-pointer`}>Studio policies</summary>
              <p className="max-w-[70ch] whitespace-pre-line pb-4 leading-[1.6]">{policies}</p>
            </details>
          ) : null}
          <div className="flex flex-wrap items-center gap-x-6">
            <span>
              © {new Date().getFullYear()} {name}
            </span>
            <TextLink href={`https://${PLATFORM_DOMAIN}/privacy`}>Privacy policy</TextLink>
            <TextLink href={`https://${PLATFORM_DOMAIN}/terms`}>Website terms</TextLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
