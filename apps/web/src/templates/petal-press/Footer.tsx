/* eslint-disable @next/next/no-img-element -- logos have unknown proportions */
import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { logoSources } from "../logo";
import { Bloom } from "./Print";
import { PLANTING } from "./look";
import { TextLink, container, type NavLink } from "./parts";
import styles from "./petal.module.css";

/** The end papers: the name across the page under a border of the shop's five blocks. */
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
    <footer id="site-footer" className={`${styles.footer} overflow-hidden`}>
      <div aria-hidden className={styles.border}>
        {Array.from({ length: 15 }, (_, index) => (
          <Bloom key={index} name={PLANTING[index % PLANTING.length]} className="w-[6.5rem] shrink-0" />
        ))}
      </div>
      <div className={`${container} pb-10 pt-12 md:pt-16`}>
        <div className="grid gap-x-14 gap-y-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            {logo ? (
              <img {...logoSources(logo, 240)} alt={name} className="h-14 w-auto max-w-[240px] object-contain" />
            ) : (
              <p className={`${styles.block} break-words text-[clamp(2.75rem,2rem+3vw,4.75rem)]`}>{name}</p>
            )}
            {statement ? <p className="mt-4 max-w-[42ch] text-[1.0625rem] leading-relaxed">{statement}</p> : null}
          </div>
          {links.length ? (
            <nav aria-label="Footer" className="lg:col-span-2">
              <ul>
                {links.map((link) => (
                  <li key={link.href}>
                    <TextLink href={link.href}>{link.label}</TextLink>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          <div className="lg:col-span-4">
            {address ? <address className="py-2.5 not-italic leading-relaxed">{address}</address> : null}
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
        </div>
        <div className="mt-12 flex flex-wrap items-start gap-x-7 gap-y-1 text-[0.9375rem]">
          <p className="mr-auto py-2.5">
            © {new Date().getFullYear()} {name}
          </p>
          {policies ? (
            <details className="max-w-[60ch]">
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
