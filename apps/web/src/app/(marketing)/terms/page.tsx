import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — Glam Site Studios",
  description: "The terms that apply when you use Glam Site Studios.",
};

const SECTIONS: [string, string][] = [
  [
    "Using Glam Site Studios",
    "You're responsible for the content you add to your website — services, prices, photos and anything else. Please only add content you have the right to use.",
  ],
  [
    "Billing",
    "Hosting is billed monthly (or as stated at checkout) through Stripe. You can cancel any time from your dashboard; your site stays live until the end of the period you've already paid for.",
  ],
  [
    "Your clients' bookings",
    "If you connect a booking platform, that platform's own terms apply to the booking itself. Any payments or deposits a client pays through your site go to your own connected Stripe account, not to us.",
  ],
  [
    "Uptime and changes",
    "We aim to keep your site online and fast, but we don't guarantee 100% uptime. We may update these terms or our features over time — significant changes will be communicated by email.",
  ],
  [
    "Ending your account",
    "You can close your account at any time from your dashboard. We may suspend or close an account that's used to break the law, abuse the platform, or harm other users.",
  ],
  [
    "Contact",
    "Questions about these terms? Email hello@glamsitestudio.com.",
  ],
];

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-20 md:px-8 md:py-28">
      <h1 className="font-editorial text-4xl leading-tight md:text-5xl">Terms of Service</h1>
      <p className="mt-4 text-sm text-smoke">Last updated {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long" })}</p>
      <p className="mt-8 leading-relaxed text-smoke">
        This is a plain-language summary of the terms that apply when you use Glam Site Studios. It's an
        early version, written to be read rather than skimmed past — if anything here is unclear, email us
        and we'll explain it properly.
      </p>
      <div className="mt-10 grid gap-8">
        {SECTIONS.map(([title, body]) => (
          <section key={title}>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-2 leading-relaxed text-smoke">{body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
