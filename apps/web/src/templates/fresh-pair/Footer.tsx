/* eslint-disable @next/next/no-img-element -- logos have unknown proportions */
import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { logoSources } from "../logo";
import { Outsole, SocialLinks, TextLink, container, type NavLink, type SocialLink } from "./parts";
import styles from "./freshpair.module.css";

/** Under the sole: the name at full width, then how to find the studio and the small print. */
export function Footer({
  name,
  logo,
  statement,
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
  links: NavLink[];
  address: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  socials: SocialLink[];
  policies: string;
}) {
  return (
    <footer id="site-footer" className={styles.footer}>
      <Outsole />
      <div className={`${container} pb-10 pt-14 md:pt-20`}>
        {logo ? (
          <img {...logoSources(logo, 240)} alt={name} className="h-14 w-auto max-w-[240px] object-contain" />
        ) : (
          <p className={`${styles.mold} ${styles.footerName}`}>{name}</p>
        )}
        {statement ? <p className="mt-5 max-w-[52ch] text-[1.0625rem] leading-relaxed">{statement}</p> : null}

        <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {links.length ? (
            <nav aria-label="Footer">
              <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-1">
                {links.map((link) => (
                  <li key={link.href}>
                    <TextLink href={link.href}>{link.label}</TextLink>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          {address ? <address className="max-w-[26ch] py-2.5 not-italic leading-relaxed">{address}</address> : null}
          {phone || email || socials.length ? (
            <div>
              <ul>
                {phone ? <li>{phoneHref ? <TextLink href={phoneHref}>{phone}</TextLink> : phone}</li> : null}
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
          <div>
            {policies ? (
              <details>
                <summary className={`${styles.link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>Studio policies</summary>
                <p className="mb-3 mt-2 max-w-[60ch] whitespace-pre-line leading-relaxed">{policies}</p>
              </details>
            ) : null}
            <ul>
              <li>
                <TextLink href={`https://${PLATFORM_DOMAIN}/privacy`}>Privacy policy</TextLink>
              </li>
              <li>
                <TextLink href={`https://${PLATFORM_DOMAIN}/terms`}>Website terms</TextLink>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-12 text-[0.9375rem]">
          © {new Date().getFullYear()} {name}
        </p>
      </div>
    </footer>
  );
}
