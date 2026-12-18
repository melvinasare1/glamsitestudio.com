import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { Button, SocialLinks, TextLink, container, type NavLink, type SocialLink } from "./parts";
import styles from "./lido.module.css";
import { logoSources } from "../logo";

/**
 * The footer on the footer colour (plum by default): the painted name in
 * butter and a line about the salon, a Book button, then the page, the
 * services, the visit details and the legal line.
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
  /** The owner's footer logo; the painted name is shown when there isn't one. */
  logo: string;
  statement: string;
  links: NavLink[];
  categories: NavLink[];
  address: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  hours: { weekday: number; label: string; text: string }[];
  socials: SocialLink[];
  bookHref: string;
  bookLabel: string;
  policies: string;
}) {
  const heading = "mb-3 text-[0.875rem] opacity-65";
  const open = hours.filter((day) => day.text !== "Closed");
  const rule = "border-[color-mix(in_srgb,currentColor_20%,transparent)]";

  return (
    <footer
      id="site-footer"
      className="bg-[var(--lido-footer)] text-[var(--lido-on-footer)]"
      style={{ "--lido-pop": "var(--lido-footer-pop)", "--lido-on-pop": "var(--lido-on-footer-pop)" } as React.CSSProperties}
    >
      <div className={`${container} pb-10 pt-16 md:pt-20`}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-4">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- owner logos come in any shape.
              <img {...logoSources(logo, 288)} alt={name} loading="lazy" decoding="async" className="max-h-32 w-auto max-w-[18rem] object-contain object-left pb-2" />
            ) : (
              <p className={`${styles.sign} break-words pb-2 text-[clamp(3rem,2rem+4vw,5rem)] text-[var(--lido-footer-mark)]`}>{name}</p>
            )}
            {statement ? <p className="mt-5 max-w-[34ch] text-[1.0625rem] leading-relaxed opacity-90">{statement}</p> : null}
            <Button href={bookHref} tone="butter" className="mt-7">
              {bookLabel}
            </Button>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
            <div>
              <p className={heading}>On this page</p>
              <ul className="grid">
                {links.map((link) => (
                  <li key={link.href}>
                    <TextLink href={link.href} className="!font-medium">
                      {link.label}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </div>
            {categories.length ? (
              <div>
                <p className={heading}>Services</p>
                <ul className="grid">
                  {categories.map((category) => (
                    <li key={category.href}>
                      <TextLink href={category.href} className="!font-medium">
                        {category.label}
                      </TextLink>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div>
              <p className={heading}>Visit</p>
              {address ? <p className="leading-relaxed">{address}</p> : null}
              {open.length ? (
                <dl className="mt-3 grid gap-0.5 text-[0.9375rem]">
                  {open.map((day) => (
                    <div key={day.weekday} className="flex gap-3">
                      <dt className="w-9 shrink-0 font-semibold">{day.label.slice(0, 3)}</dt>
                      <dd className={`${styles.tabular} opacity-85`}>{day.text}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className={heading}>Get in touch</p>
              <ul className="grid">
                {phone && phoneHref ? (
                  <li>
                    <TextLink href={phoneHref} className="!font-medium">
                      {phone}
                    </TextLink>
                  </li>
                ) : null}
                {email ? (
                  <li>
                    <TextLink href={`mailto:${email}`} className="break-all !font-medium">
                      {email}
                    </TextLink>
                  </li>
                ) : null}
              </ul>
              <SocialLinks links={socials} className="mt-1 flex-col" />
            </div>
          </nav>
        </div>

        <div className={`mt-14 flex flex-col gap-3 border-t ${rule} pt-6 text-[0.9375rem] sm:flex-row sm:flex-wrap sm:items-start sm:justify-between`}>
          <p className="opacity-75">
            © {new Date().getFullYear()} {name}
          </p>
          <ul className="flex flex-wrap gap-x-6">
            {policies ? (
              <li>
                <details>
                  <summary className={`${styles.link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>Salon policies</summary>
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
    </footer>
  );
}
