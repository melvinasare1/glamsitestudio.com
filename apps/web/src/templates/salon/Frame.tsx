import { FrontDoor, NewTabNote, Socials, Wordmark, externalProps, muted, type NavLink, type SocialLink } from "./parts";
import { longestWord } from "./look";
import { MobileMenu } from "./MobileMenu";
import styles from "./salon.module.css";

/** What sits around the rooms: the header, the closing door and the footer. */

export function Header({ name, logo, links, bookHref, bookLabel }: { name: string; logo: string; links: NavLink[]; bookHref: string; bookLabel: string }) {
  // The full label is on the front door; a long one is shortened here, where there's no room for it.
  const short = bookLabel.length > 12 ? "Book" : bookLabel;
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--sl-ink)] bg-[var(--sl-cream)]">
      <div className="mx-auto flex h-[calc(var(--sl-header)-1px)] max-w-[1760px] items-center justify-between gap-4 px-5 md:px-8 lg:px-10">
        <a href="#top" aria-label={`${name}, back to top`} className="flex min-h-11 min-w-0 items-center">
          <Wordmark name={name} logo={logo} />
        </a>
        <div className="flex shrink-0 items-center gap-2 lg:gap-8">
          {links.length ? (
            <nav aria-label="Main" className="hidden lg:block">
              <ul className="flex items-center gap-6 xl:gap-8">
                {links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className={`${styles.link} ${styles.quiet} font-medium`}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          <a href={bookHref} {...externalProps(bookHref)} data-tone="door" className={styles.btn}>
            {short}
            <NewTabNote href={bookHref} />
          </a>
          <MobileMenu links={links} />
        </div>
      </div>
    </header>
  );
}

/** The last room is the front door again, this time nearly the size of the wall. */
export function Close({ heading, body, bookHref, ctaLabel }: { heading: string; body: string; bookHref: string; ctaLabel: string }) {
  return (
    <section aria-labelledby="close-title" className={`${styles.section} ${styles.band} ${styles.split} ${styles.splitFlip}`}>
      <div className="flex flex-col justify-between gap-8 px-5 py-14 md:px-8 lg:min-h-[34rem] lg:px-10 lg:py-14">
        <div
          className={styles.fit}
          style={{ "--fit-word": longestWord(heading), "--fit-max": "clamp(2.75rem, 1.5rem + 4.6vw, 6rem)" } as React.CSSProperties}
        >
          <h2 id="close-title" className={`${styles.display} max-w-[13em]`}>
            {heading}
          </h2>
        </div>
        {body ? <p className="max-w-[44ch] whitespace-pre-line text-[1.125rem] leading-relaxed md:text-[1.25rem]">{body}</p> : null}
      </div>
      <div className="h-64 [--sl-doorway:var(--sl-close-doorway)] lg:h-auto">
        <FrontDoor href={bookHref} label={ctaLabel} large />
      </div>
    </section>
  );
}

export function Footer({
  id,
  name,
  logo,
  links,
  socials,
  address,
  phone,
  phoneHref,
  email,
  policies,
}: {
  id?: string;
  name: string;
  logo: string;
  links: NavLink[];
  socials: SocialLink[];
  address: string;
  phone: string;
  phoneHref: string | null;
  email: string;
  policies: string;
}) {
  return (
    <footer id={id} className="mx-auto max-w-[1760px] px-5 pb-8 pt-12 md:px-8 lg:px-10">
      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[1fr_2fr]">
        <div>
          <Wordmark name={name} logo={logo} />
          {address ? <address className={`mt-3 max-w-[30ch] not-italic leading-relaxed ${muted}`}>{address}</address> : null}
          {phone ? (
            <p className="mt-2">
              {phoneHref ? (
                <a href={phoneHref} className={styles.link}>
                  {phone}
                </a>
              ) : (
                phone
              )}
            </p>
          ) : null}
          {email ? (
            <p>
              <a href={`mailto:${email}`} className={`${styles.link} break-all`}>
                {email}
              </a>
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-start justify-between gap-6">
          {links.length ? (
            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-7">
                {links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className={`${styles.link} ${styles.quiet}`}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          <Socials links={socials} />
        </div>
      </div>
      <div className={`mt-10 flex flex-wrap items-start justify-between gap-x-8 border-t border-[var(--sl-line)] pt-4 text-[0.875rem] ${muted}`}>
        <p className="py-3">
          © {new Date().getFullYear()} {name}
        </p>
        {policies ? (
          <details className="max-w-[60ch]">
            <summary className={`${styles.link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>Policies</summary>
            <p className="whitespace-pre-line pb-4 leading-relaxed">{policies}</p>
          </details>
        ) : null}
        <p className="py-3">
          Website by{" "}
          <a href="https://glamsitestudio.com" className="underline underline-offset-4">
            Glam Site Studios
          </a>
        </p>
      </div>
    </footer>
  );
}
