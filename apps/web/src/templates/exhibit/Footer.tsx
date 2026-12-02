import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { SocialLinks, TextLink, container, mono, type NavLink, type SocialLink } from "./parts";
import styles from "./exhibit.module.css";

/**
 * The footer on the owner's footer colour: statement, a site map, visit
 * details, the legal line, and the salon's name set as one huge line of
 * vinyl, cropped by the bottom of the page.
 */
export function Footer({
  name,
  statement,
  links,
  rooms,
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
  statement: string;
  links: NavLink[];
  rooms: NavLink[];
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
  const rule = "border-[color-mix(in_srgb,currentColor_22%,transparent)]";
  const heading = `${mono} mb-4 opacity-60`;
  const open = hours.filter((day) => day.text !== "Closed");

  return (
    <footer id="site-footer" className="overflow-hidden bg-[var(--ex-footer)] text-[var(--ex-on-footer)]">
      <div className={`${container} pt-20 md:pt-24`}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-4">
            {statement ? <p className="max-w-[30ch] text-[1.375rem] font-medium leading-[1.3] tracking-[-0.015em]">{statement}</p> : null}
            <TextLink href={bookHref} className="mt-4 text-[1.0625rem]">
              {bookLabel}
            </TextLink>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
            <div>
              <p className={heading}>Index</p>
              <ul className="grid gap-1">
                {links.map((link) => (
                  <li key={link.href}>
                    <TextLink href={link.href} className="min-h-10">
                      {link.label}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </div>
            {rooms.length ? (
              <div>
                <p className={heading}>Services</p>
                <ul className="grid gap-1">
                  {rooms.map((room) => (
                    <li key={room.href}>
                      <TextLink href={room.href} className="min-h-10">
                        {room.label}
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
                <dl className="mt-3 grid gap-0.5">
                  {open.map((day) => (
                    <div key={day.weekday} className="flex gap-3">
                      <dt className="w-10 shrink-0">{day.label.slice(0, 3)}</dt>
                      <dd className={`${mono} opacity-80`}>{day.text}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className={heading}>Contact</p>
              <ul className="grid gap-1">
                {phone && phoneHref ? (
                  <li>
                    <TextLink href={phoneHref} className="min-h-10">
                      {phone}
                    </TextLink>
                  </li>
                ) : null}
                {email ? (
                  <li>
                    <TextLink href={`mailto:${email}`} className="min-h-10 break-all">
                      {email}
                    </TextLink>
                  </li>
                ) : null}
              </ul>
              <SocialLinks links={socials} className="mt-2 flex-col" />
            </div>
          </nav>
        </div>

        <div className={`mt-16 flex flex-col gap-4 border-t ${rule} pt-6 text-[0.875rem] sm:flex-row sm:flex-wrap sm:items-start sm:justify-between`}>
          <p className="opacity-70">
            © {new Date().getFullYear()} {name}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {policies ? (
              <li>
                <details>
                  <summary className={`${styles.textLink} min-h-10 cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                    Salon policies
                  </summary>
                  <p className="mt-2 max-w-[60ch] whitespace-pre-line leading-relaxed opacity-80">{policies}</p>
                </details>
              </li>
            ) : null}
            <li>
              <TextLink href={`https://${PLATFORM_DOMAIN}/privacy`} className="min-h-10">
                Privacy
              </TextLink>
            </li>
            <li>
              <TextLink href={`https://${PLATFORM_DOMAIN}/terms`} className="min-h-10">
                Website terms
              </TextLink>
            </li>
          </ul>
        </div>
      </div>

      <p
        aria-hidden
        className={`${styles.vinyl} mt-10 select-none whitespace-nowrap px-2 leading-[0.72] [margin-bottom:-0.06em]`}
        // Sized so the name spans the page: shorter names set larger, capped.
        style={{ fontSize: `${Math.min(27, 190 / Math.max(name.length, 1)).toFixed(2)}vw` }}
      >
        {name}
      </p>
    </footer>
  );
}
