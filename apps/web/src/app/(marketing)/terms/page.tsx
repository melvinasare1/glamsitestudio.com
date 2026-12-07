import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — Glam Site Studios",
  description: "The terms that apply when you use Glam Site Studios.",
};

// Change this whenever the terms below change.
const LAST_UPDATED = "7 December 2026";

const SECTIONS: [string, string][] = [
  [
    "Using Glam Site Studios",
    "You're responsible for the content you add to your website — services, prices, photos and anything else. Please only add content you have the right to use.",
  ],
  [
    "Billing",
    "Hosting is a subscription billed through Stripe, monthly or yearly, at the price shown for your plan at checkout. On your first monthly plan with us, the first month costs $1; after that, and on yearly plans, the plan's normal price applies. Prices are in US dollars. We're not currently registered for VAT, so no VAT is added. If you change plan, the difference is worked out for the rest of your billing period.",
  ],
  [
    "Cancelling your plan",
    "You can cancel any time from your dashboard. Your site stays live until the end of the period you've already paid for, then it goes offline. Your content stays in your dashboard, and you can relaunch by starting a new plan. We don't refund partial periods.",
  ],
  [
    "Taking payments from your clients",
    "If you take deposits or payments on your site, you connect your own Stripe account from the dashboard and accept Stripe's Connected Account Agreement. Your clients pay you directly: you're the seller, your business name appears on their card statement, and the money goes to your Stripe account and then your bank, never to us. Stripe's own processing fees come out of your Stripe balance.",
  ],
  [
    "Our fee on client payments",
    "We charge a platform fee of 1% of each payment a client makes through your site. It's taken automatically when the payment is made. If you refund a client, the matching part of our fee is refunded to you too.",
  ],
  [
    "Refunds and disputes with your clients",
    "Refunds and chargebacks on your clients' payments are between you and your client, and come out of your Stripe balance. Your booking policy on your site (for example, when deposits are refunded) is yours to set and keep to. If a client disputes a payment with their bank, we'll email you, and you respond to it in your Stripe account.",
  ],
  [
    "Booking platforms",
    "If you link to another booking platform instead of using ours, that platform's own terms apply to those bookings.",
  ],
  [
    "Uptime and changes",
    "We aim to keep your site online and fast, but we don't guarantee 100% uptime. We may update these terms or our features over time — significant changes will be communicated by email.",
  ],
  [
    "Ending your account",
    "You can ask us to close your account at any time by emailing hello@glamsitestudio.com. We may suspend or close an account that's used to break the law, abuse the platform, or harm other users.",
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
      <p className="mt-4 text-sm text-smoke">Last updated {LAST_UPDATED}</p>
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
