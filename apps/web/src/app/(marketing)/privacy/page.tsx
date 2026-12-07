import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — Glam Site Studios",
  description: "How Glam Site Studios collects, uses and protects your information.",
};

// Change this whenever the policy below changes.
const LAST_UPDATED = "7 December 2026";

const SECTIONS: [string, string][] = [
  [
    "What we collect",
    "When you sign up, we collect your name, email address, business details and anything you add to your website (services, prices, photos, opening hours). If a client books through your site, we collect what they enter in that booking form.",
  ],
  [
    "How we use it",
    "We use this information to run your website, process payments, send booking and account emails, and provide support. We don't sell your data or your clients' data to anyone.",
  ],
  [
    "Payments",
    "Payments are handled by Stripe. We never see or store your card details — Stripe's own privacy policy covers how they process payment information.",
  ],
  [
    "Hosting and storage",
    "Your website and account data are hosted on Supabase. Data is encrypted in transit and at rest, and every business's data is kept separate from every other business's.",
  ],
  [
    "Cookies",
    "We use essential cookies to keep you signed in and remember basic preferences. We don't use third-party advertising trackers.",
  ],
  [
    "Live chat",
    "The chat on our website is provided by tawk.to. If you use it, tawk.to stores your messages and anything you share there (such as your name or email), and sets its own cookies so the conversation carries on between pages. tawk.to's own privacy policy covers how they process that information.",
  ],
  [
    "Your choices",
    "You can update or delete your account information from your dashboard at any time, or contact us to request a full export or deletion of your data.",
  ],
  [
    "Contact",
    "Questions about this policy? Email hello@glamsitestudio.com.",
  ],
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-20 md:px-8 md:py-28">
      <h1 className="font-editorial text-4xl leading-tight md:text-5xl">Privacy Policy</h1>
      <p className="mt-4 text-sm text-smoke">Last updated {LAST_UPDATED}</p>
      <p className="mt-8 leading-relaxed text-smoke">
        This is a plain-language summary of how Glam Site Studios handles your information. It's an early
        version of our policy, written to be read rather than skimmed past — if anything here is unclear,
        email us and we'll explain it properly.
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
