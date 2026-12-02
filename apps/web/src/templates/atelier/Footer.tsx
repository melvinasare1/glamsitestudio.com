import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { SocialLinks, TextLink, Wordmark, container, label, type NavLink, type SocialLink } from "./parts";

/** Site map, visit details and the legal line, on the owner's footer colour. */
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
  hours: { label: string; text: string }[];
  socials: SocialLink[];
  bookHref: string;
  bookLabel: string;
  policies: string;
}) {
  const heading = `${label} mb-4 opacity-60`;
  const linkClass =
    "inline-flex min-h-11 items-center underline lg:min-h-8 decoration-transparent underline-offset-4 transition-colors hover:decoration-current";
  return (
    <footer id="site-footer" className="bg-[var(--at-footer)] pb-10 pt-16 text-[var(--at-on-footer)] lg:pb-10">
      <div className={container}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-8">
          <div className="col-span-2 lg:col-span-4">
            <Wordmark name={name} logo={logo} />
            {statement ? <p className="mt-5 max-w-[36ch] leading-relaxed opacity-80">{statement}</p> : null}
            <TextLink href={bookHref} className="mt-4">
              {bookLabel}
            </TextLink>
            <SocialLinks links={socials} className="-ml-3 mt-4" />
          </div>

          <nav aria-label="Footer" className="lg:col-span-2">
            <h2 className={heading}>Explore</h2>
            <ul>
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={linkClass}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {categories.length ? (
            <div className="lg:col-span-2">
              <h2 className={heading}>Services</h2>
              <ul>
                {categories.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className={linkClass}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="col-span-2 sm:col-span-1 lg:col-span-2">
            <h2 className={heading}>Visit</h2>
            {address ? <p className="leading-relaxed">{address}</p> : null}
            <ul className="mt-2">
              {phoneHref ? (
                <li>
                  <a href={phoneHref} className={linkClass}>
                    {phone}
                  </a>
                </li>
              ) : null}
              {email ? (
                <li>
                  <a href={`mailto:${email}`} className={`${linkClass} break-all`}>
                    {email}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          {hours.length ? (
            <div className="col-span-2 sm:col-span-1 lg:col-span-2">
              <h2 className={heading}>Hours</h2>
              <dl className="space-y-1 text-[0.9375rem]">
                {hours.map((day) => (
                  <div key={day.label} className="flex justify-between gap-4">
                    <dt className="opacity-75">{day.label.slice(0, 3)}</dt>
                    <dd className="tabular-nums">{day.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-[color-mix(in_srgb,currentColor_20%,transparent)] pt-6 text-[0.875rem] sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
          <p className="opacity-70">
            © {new Date().getFullYear()} {name}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {policies ? (
              <li>
                <details className="group">
                  <summary className={`${linkClass} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                    Salon policies
                  </summary>
                  <p className="mt-2 max-w-[60ch] whitespace-pre-line leading-relaxed opacity-80">{policies}</p>
                </details>
              </li>
            ) : null}
            <li>
              <a href={`https://${PLATFORM_DOMAIN}/privacy`} className={linkClass}>
                Privacy
              </a>
            </li>
            <li>
              <a href={`https://${PLATFORM_DOMAIN}/terms`} className={linkClass}>
                Website terms
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
