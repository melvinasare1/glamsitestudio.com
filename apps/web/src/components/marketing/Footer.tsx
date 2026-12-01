import { ownerLoginHref, ownerSignupHref } from "./nav";
import { Wordmark } from "./Header";

const SUPPORT_EMAIL = "hello@glamsitestudio.com";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Get started",
    links: [
      { href: "/", label: "Home" },
      { href: "/#templates", label: "Templates" },
      { href: "/#pricing", label: "Pricing" },
      { href: ownerSignupHref(), label: "Start for free" },
      { href: ownerLoginHref(), label: "Log in" },
    ],
  },
  {
    title: "Templates",
    links: [
      { href: "/demo/atelier", label: "Colour & Curl Studio" },
      { href: "/demo/luxe", label: "Hair Salon" },
      { href: "/demo/salon", label: "Beauty Salon" },
      { href: "/demo/hair-studio", label: "Wig Boutique" },
      { href: "/demo/heavenly-massage", label: "Massage & Wellness" },
      { href: "/demo/exhibit", label: "Gallery Hair Studio" },
      { href: "/#templates", label: "View all templates" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
  {
    title: "Support",
    links: [{ href: `mailto:${SUPPORT_EMAIL}`, label: "Contact us" }],
  },
];

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export function Footer() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto grid max-w-[82rem] gap-10 px-5 py-14 md:px-8 lg:grid-cols-[1.1fr_repeat(4,1fr)] lg:gap-8">
        <div>
          <Wordmark />
          <p className="mt-3 max-w-xs text-sm text-mauve">Websites for hair and beauty businesses.</p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-sm font-semibold text-plum">{column.title}</p>
            <ul className="mt-4 grid gap-3">
              {column.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-mauve transition-colors hover:text-plum">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-[82rem] flex-col-reverse gap-3 px-5 py-6 text-xs text-mauve/80 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <p>© {new Date().getFullYear()} Glam Site Studios</p>
          <nav aria-label="Legal" className="flex gap-5">
            {LEGAL_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-plum">
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
