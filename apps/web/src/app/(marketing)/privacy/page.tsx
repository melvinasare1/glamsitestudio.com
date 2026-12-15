import type { Metadata } from "next";
import { operatorSuffix } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy — Glam Site Studios",
  description: "How Glam Site Studios collects, uses and protects your information.",
};

// Change this whenever the policy below changes.
const LAST_UPDATED = "15 December 2026";

type Section = { id: string; title: string; body: string[] };

// Keep this in step with what the code actually does: which services we send
// data to, which cookies we set, and what the booking form collects. If you add
// a new processor (analytics, email, chat, payments), add it under "Who we
// share it with" and, if it sets cookies, under "Cookies and analytics".
const SECTIONS: Section[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: [
      `Glam Site Studios${operatorSuffix()} builds and hosts websites for hair and beauty businesses. This policy covers glamsitestudio.com, the owner dashboard, and the websites we host for salons.`,
      "There are two kinds of people whose information we handle: business owners who sign up with us (\"owners\"), and the clients who visit an owner's website or book with them (\"clients\").",
    ],
  },
  {
    id: "owners",
    title: "If you're a business owner",
    body: [
      "When you sign up we collect your email address. As you set up your site we store what you add: your business name, contact details, address, services and prices, opening hours, team members, photos, policies and any other website content.",
      "When you subscribe, Stripe collects your payment details and billing address. We store your Stripe customer and subscription IDs and your plan, but never your full card number. If you connect Stripe to take payments from clients, we store your connected account ID so we can route those payments to you.",
      "If you fill in a contact or enquiry form on glamsitestudio.com before signing up, we keep what you send so we can reply.",
      "We use this to run your website and dashboard, bill your subscription, send you account, billing and booking emails, answer support requests, and keep the platform secure.",
    ],
  },
  {
    id: "clients",
    title: "If you booked with a salon that uses Glam Site Studios",
    body: [
      "When you book an appointment, we collect your name, email address, phone number, any notes you add, and the service, team member and time you chose. If the salon takes a deposit or payment, Stripe processes your card on the salon's behalf; we see the payment status, not your card details.",
      "We hold these details for the salon so they can manage your appointment, and we use them to send your booking confirmation and any updates or cancellation emails. The salon you booked with decides how your details are used beyond that, so questions about their use (for example, marketing from the salon) are best sent to them. We'll help them answer any request you make.",
      "If you send a message through a salon's contact form, it's stored and passed to that salon.",
    ],
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: [
      "We don't sell personal information, and we don't share it for advertising. We use these providers to run the service, and they only process data on our instructions:",
      "Supabase (database, sign-in and file storage, hosted in Ireland). Vercel (website hosting). Stripe (subscriptions, and payments to salons through Stripe Connect). Resend (sending emails). PostHog (website analytics, in the United States). tawk.to (live chat on glamsitestudio.com and in the dashboard).",
      "We may also share information if the law requires it, or to protect our users or the platform from fraud or abuse.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and analytics",
    body: [
      "The dashboard uses essential cookies to keep you signed in.",
      "Salon websites use PostHog to count visits, page views and booking steps, so owners can see how their site is doing. PostHog stores a random identifier in your browser for this. We don't build profiles of individual clients or use this for advertising.",
      "If you use the live chat on glamsitestudio.com or in the dashboard, tawk.to sets its own cookies so the conversation carries on between pages, and stores what you write there.",
    ],
  },
  {
    id: "security",
    title: "Security",
    body: [
      "Data is encrypted in transit and at rest. Each business's data is kept separate from every other business's, enforced in the database, and only the owner (and the team members they invite) can see their bookings and clients. We record IP addresses briefly to rate-limit forms and stop spam.",
    ],
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: [
      "We keep an owner's account and website content while the account is open. If you cancel your plan, your content stays in your dashboard so you can relaunch; ask us and we'll delete it. Booking records are kept for as long as the salon's account exists, unless the salon or the client asks us to delete them. Billing records are kept as long as tax and accounting law requires.",
    ],
  },
  {
    id: "international",
    title: "Where your data is stored",
    body: [
      "Our main database is in Ireland, and some of our providers (such as PostHog, Resend and Stripe) process data in the United States and elsewhere. Wherever data goes, we use providers that protect it with contractual safeguards.",
    ],
  },
  {
    id: "rights",
    title: "Your rights",
    body: [
      "Depending on where you live (for example under the GDPR in the UK and EU, Ghana's Data Protection Act, or US state privacy laws), you can ask to see, correct, export or delete your personal information, or object to how we use it. Owners can edit most of their information from the dashboard. For anything else, email us and we'll reply within 30 days. You can also complain to your local data protection authority.",
    ],
  },
  {
    id: "children",
    title: "Children",
    body: [
      "Glam Site Studios is for businesses and isn't aimed at children. We don't knowingly collect information from anyone under 16 without a parent or guardian.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: [
      "If we change this policy, we'll update the date at the top. If a change is significant, we'll email owners before it takes effect.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    body: ["Questions or requests about your data? Email hello@glamsitestudio.com."],
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-20 md:px-8 md:py-28">
      <h1 className="font-editorial text-4xl leading-tight md:text-5xl">Privacy Policy</h1>
      <p className="mt-4 text-sm text-smoke">Last updated {LAST_UPDATED}</p>
      <p className="mt-8 leading-relaxed text-smoke">
        This is a plain-language explanation of how Glam Site Studios handles your information. If anything
        here is unclear, email us and we'll explain it properly.
      </p>
      <div className="mt-10 grid gap-8">
        {SECTIONS.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-24">
            <h2 className="text-lg font-semibold">{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-2 leading-relaxed text-smoke">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
