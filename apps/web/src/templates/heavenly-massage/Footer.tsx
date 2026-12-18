import { SocialLinks, external, type SocialLink } from "./parts";
import styles from "./hm.module.css";
import { logoSources } from "../logo";

/** The owner's footer colour, with the name set large and everything else small and quiet. */
export function Footer({
  name,
  logo,
  tagline,
  statement,
  links,
  address,
  phone,
  phoneHref,
  email,
  socials,
  bookHref,
  bookLabel,
}: {
  name: string;
  /** The owner's footer logo; the name is shown when there isn't one. */
  logo: string;
  tagline: string;
  statement: string;
  links: { href: string; label: string }[];
  address: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  socials: SocialLink[];
  bookHref: string;
  bookLabel: string;
}) {
  const line = "border-[color-mix(in_srgb,var(--hm-on-footer)_16%,transparent)]";
  return (
    <footer className="bg-[var(--hm-footer)] text-[var(--hm-on-footer)]">
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-8 pt-20 sm:px-8 md:pt-24 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-6">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- owner logos come in any shape.
              <img {...logoSources(logo, 288)} alt={name} loading="lazy" decoding="async" className="max-h-32 w-auto max-w-[18rem] object-contain object-left" />
            ) : (
              <p className={`${styles.display} text-[clamp(2.75rem,2rem+3vw,4.5rem)] leading-[0.95]`}>{name}</p>
            )}
            {tagline ? <p className="mt-3 text-[1.0625rem] opacity-90">{tagline}</p> : null}
            {statement ? <p className="mt-5 max-w-[44ch] text-[1rem] leading-relaxed opacity-75">{statement}</p> : null}
            <a
              href={bookHref}
              {...external(bookHref)}
              className="mt-8 inline-flex min-h-12 items-center rounded-full bg-[var(--hm-footer-pop)] px-6 text-[0.9375rem] font-semibold text-[var(--hm-on-footer-pop)] transition-opacity hover:opacity-90"
            >
              {bookLabel}
            </a>
          </div>
          {links.length ? (
            <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-8">
              <ul className="grid gap-3 text-[0.9375rem]">
                {links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="opacity-80 transition-opacity hover:opacity-100">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          <div className="grid content-start gap-3 text-[0.9375rem] lg:col-span-3">
            {address ? <p className="opacity-80">{address}</p> : null}
            {phone && phoneHref ? (
              <a href={phoneHref} className={`${styles.figures} w-fit opacity-80 hover:opacity-100`}>
                {phone}
              </a>
            ) : null}
            {email ? (
              <a href={`mailto:${email}`} className="w-fit break-all opacity-80 hover:opacity-100">
                {email}
              </a>
            ) : null}
            <SocialLinks links={socials} className="mt-2" />
          </div>
        </div>
        <div className={`mt-16 flex flex-col gap-3 border-t pt-6 text-[0.8125rem] opacity-70 sm:flex-row sm:items-center sm:justify-between ${line}`}>
          <p>
            © {new Date().getFullYear()} {name}
          </p>
          <a href="#top" className="w-fit hover:opacity-100">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
