import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";
import { logoSources } from "../logo";
import { Button, SocialLinks, TextLink, container, type Department, type NavLink, type SocialLink } from "./parts";
import styles from "./ca.module.css";

/**
 * The footer as the magazine's colophon, on the footer colour (ink by
 * default): the name as a small nameplate and a line about the salon, a
 * Book button, then the contents, the services, the visit details, the
 * salon's policies in small print and the legal line.
 */
export function Colophon({
  name,
  logo,
  statement,
  departments,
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
  buttonTone,
}: {
  name: string;
  /** The owner's footer logo; the name is set in headline ink when there isn't one. */
  logo: string;
  statement: string;
  departments: Department[];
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
  /** Paper on a dark footer, the spot colour on a light one. */
  buttonTone: "paper" | "spot";
}) {
  const open = hours.filter((day) => day.text !== "Closed");
  const head = `${styles.kicker} mb-3 opacity-70`;
  const year = new Date().getFullYear();

  return (
    <footer
      className="bg-[var(--ca-footer)] text-[var(--ca-on-footer)]"
      style={{ "--ca-spot-text": "var(--ca-footer-spot)" } as React.CSSProperties}
    >
      <div className={`${container} pb-10 pt-14 md:pt-20`}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- owner logos come in any shape.
            <img {...logoSources(logo, 288)} alt={name} loading="lazy" decoding="async" className="max-h-28 w-auto max-w-[18rem] object-contain object-left" />
          ) : (
            <p className={`${styles.display} ${styles.upper} break-words text-[clamp(3rem,1.8rem+5vw,6.5rem)] !font-black !leading-[0.85]`}>{name}</p>
          )}
          <Button href={bookHref} tone={buttonTone}>
            {bookLabel}
          </Button>
        </div>
        <div aria-hidden className={`${styles.doubleRule} mt-6`} />

        <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className={head}>Colophon</p>
            {statement ? <p className={`${styles.text} max-w-[40ch] text-[1.125rem] italic leading-relaxed`}>{statement}</p> : null}
            <SocialLinks links={socials} className={`${styles.text} mt-3`} />
          </div>

          {departments.length ? (
            <nav aria-label="Footer" className="lg:col-span-2">
              <p className={head}>Contents</p>
              <ul className="grid">
                {departments.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className={`${styles.text} inline-flex min-h-9 items-center gap-2 text-[1.0625rem] hover:underline`}>
                      <span className={`${styles.kicker} ${styles.tabular} opacity-60`}>{item.number}</span>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          {categories.length ? (
            <div className="lg:col-span-2">
              <p className={head}>Field guide</p>
              <ul className="grid">
                {categories.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className={`${styles.text} inline-flex min-h-9 items-center text-[1.0625rem] hover:underline`}>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className={`${styles.text} text-[1.0625rem] leading-relaxed lg:col-span-4`}>
            <p className={head}>Find us</p>
            {address ? <p>{address}</p> : null}
            {open.length ? (
              <ul className={`mt-3 ${styles.tabular}`}>
                {open.map((day) => (
                  <li key={day.weekday} className="flex justify-between gap-4">
                    <span>{day.label}</span>
                    <span>{day.text}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-3 grid">
              {phone && phoneHref ? <TextLink href={phoneHref}>{phone}</TextLink> : null}
              {email ? (
                <TextLink href={`mailto:${email}`} className="break-all">
                  {email}
                </TextLink>
              ) : null}
            </div>
          </div>
        </div>

        {policies ? (
          <div className={`mt-12 border-t ${styles.rule} pt-6`}>
            <p className={head}>Small print</p>
            <p className={`${styles.text} max-w-[100ch] whitespace-pre-line text-[0.9375rem] leading-relaxed opacity-80`}>{policies}</p>
          </div>
        ) : null}

        <div className={`${styles.kicker} mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t ${styles.rule} pt-6 !text-[0.875rem] opacity-80`}>
          <p>
            © {year} {name}
          </p>
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <a href={`https://${PLATFORM_DOMAIN}/privacy`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                Privacy policy
              </a>
            </li>
            <li>
              <a href={`https://${PLATFORM_DOMAIN}/terms`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                Website terms
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
