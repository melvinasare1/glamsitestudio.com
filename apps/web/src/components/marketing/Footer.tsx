import { FEATURED_TEMPLATES, SUPPORT_EMAIL, ownerLoginHref, ownerSignupHref } from "./nav";
import { Wordmark } from "./brand";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Product",
    links: [
      { href: "/#templates", label: "Templates" },
      { href: "/#platform", label: "Features" },
      { href: "/#booking", label: "Online booking" },
      { href: "/#pricing", label: "Pricing" },
    ],
  },
  {
    title: "Templates",
    links: FEATURED_TEMPLATES.map((template) => ({ href: `/demo/${template.templateId}`, label: template.name })),
  },
  {
    title: "Help",
    links: [
      { href: "/#faq", label: "FAQs" },
      { href: "/#done-for-you", label: "We build it for you" },
      { href: `mailto:${SUPPORT_EMAIL}`, label: "Contact us" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: ownerSignupHref(), label: "Get started" },
      { href: ownerLoginHref(), label: "Log in" },
    ],
  },
];

const LEGAL_LINKS = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

export function Footer() {
  return (
    <footer className="bg-night text-ivory">
      <div className="mx-auto grid max-w-[82rem] gap-12 px-5 py-16 md:px-8 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:gap-8 lg:py-20">
        <div>
          <Wordmark className="text-ivory" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/65">
            Websites, online booking and one dashboard for hair and beauty businesses.
          </p>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="mt-6 inline-block text-sm font-semibold text-champagne underline decoration-champagne/40 underline-offset-4 transition-colors hover:decoration-champagne"
          >
            {SUPPORT_EMAIL}
          </a>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-4 lg:gap-8">
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">{column.title}</p>
              <ul className="mt-4 grid gap-1">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="inline-flex min-h-[2.25rem] items-center text-sm text-ivory/75 transition-colors hover:text-ivory"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[82rem] flex-col-reverse gap-3 px-5 py-6 text-xs text-ivory/55 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <p>© {new Date().getFullYear()} Glam Site Studios. Prices in US dollars.</p>
          <nav aria-label="Legal" className="flex gap-6">
            {LEGAL_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="inline-flex min-h-[2.25rem] items-center hover:text-ivory">
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
