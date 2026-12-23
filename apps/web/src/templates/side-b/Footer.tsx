/* eslint-disable @next/next/no-img-element -- logos have unknown proportions */
import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { logoSources } from "../logo";
import { TextLink, container, quiet, rule, type NavLink } from "./parts";
import styles from "./sideb.module.css";

/** Lights out: the name, the way back up, and the small print. */
export function Footer({
  name,
  logo,
  statement,
  links,
  address,
  phone,
  phoneHref,
  email,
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
  policies: string;
}) {
  return (
    <footer id="site-footer" className={styles.footer}>
      <div className={`${container} pt-16 md:pt-24`}>
        {logo ? (
          <img {...logoSources(logo, 280)} alt={name} className="h-16 w-auto max-w-[280px] object-contain" />
        ) : (
          <p className={`${styles.display} ${styles.footerName}`}>{name}</p>
        )}
        <div className={`mt-10 grid gap-10 border-t pt-8 sm:grid-cols-2 lg:grid-cols-12 ${rule}`}>
          {statement ? <p className={`max-w-[26rem] text-[1.0625rem] leading-[1.6] lg:col-span-5 ${quiet}`}>{statement}</p> : null}
          <div className="lg:col-span-3">
            {address ? <address className="not-italic leading-[1.6]">{address}</address> : null}
            {phone && phoneHref ? (
              <p>
                <TextLink href={phoneHref}>{phone}</TextLink>
              </p>
            ) : null}
            {email ? (
              <p>
                <TextLink href={`mailto:${email}`} className="break-all">
                  {email}
                </TextLink>
              </p>
            ) : null}
          </div>
          {links.length ? (
            <ul className="grid grid-cols-2 lg:col-span-2 lg:block">
              {links.map((link) => (
                <li key={link.href}>
                  <TextLink href={link.href}>{link.label}</TextLink>
                </li>
              ))}
            </ul>
          ) : null}
          <ul className="grid grid-cols-2 lg:col-span-2 lg:block">
            <li>
              <TextLink href={`https://${PLATFORM_DOMAIN}/privacy`}>Privacy policy</TextLink>
            </li>
            <li>
              <TextLink href={`https://${PLATFORM_DOMAIN}/terms`}>Website terms</TextLink>
            </li>
          </ul>
        </div>
        {policies ? (
          <details className="mt-6">
            <summary className={`${styles.link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>Salon policies</summary>
            <p className={`mt-3 max-w-[60ch] whitespace-pre-line leading-[1.65] ${quiet}`}>{policies}</p>
          </details>
        ) : null}
        <p className={`mt-10 text-[0.9375rem] ${quiet}`}>
          © {new Date().getFullYear()} {name}
        </p>
      </div>
    </footer>
  );
}
