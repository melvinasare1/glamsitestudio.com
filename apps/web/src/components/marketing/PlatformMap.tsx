import { CalendarDays, Check, Contact, Globe, Mail, MessageCircle, Sparkles } from "lucide-react";
import { EMAIL_QUOTA_BY_TIER } from "@glamsite/shared/billing";
import { BrowserFrame } from "./DeviceFrames";

/*
 * "Platform anatomy": the owner dashboard in the middle, its parts pinned
 * around it like a product spread. The dashboard is drawn from the real
 * Overview page (apps/dashboard/src/app/(owner)/page.tsx): its sidebar
 * sections, setup checklist, account manager and messages panels.
 */

type Part = { icon: typeof Globe; title: string; body: string; addon?: boolean };

const fmt = (n: number) => n.toLocaleString("en-US");

const LEFT: Part[] = [
  {
    icon: Globe,
    title: "Your website",
    body: "Edit text, photos, prices and your team from your phone. Switch template any time and keep everything.",
  },
  {
    icon: CalendarDays,
    title: "Online booking",
    body: "Services, staff and real availability, with deposits or full payment through your own Stripe account.",
    addon: true,
  },
  {
    icon: Contact,
    title: "Customers",
    body: "Everyone who books is added to your client list automatically. No sign-up needed from them.",
    addon: true,
  },
];

const RIGHT: Part[] = [
  {
    icon: Mail,
    title: "Emails",
    body: `Confirmations and cancellations sent for you: ${fmt(EMAIL_QUOTA_BY_TIER.basic)} to ${fmt(EMAIL_QUOTA_BY_TIER.premium)} a month, depending on your plan.`,
  },
  {
    icon: Sparkles,
    title: "Marketing",
    body: "Discount codes, and referral links that reward clients with a code when a friend books.",
    addon: true,
  },
  {
    icon: MessageCircle,
    title: "Messages",
    body: "Enquiries from your website land in your dashboard, not lost in your DMs.",
  },
];

function PartItem({ part }: { part: Part }) {
  const Icon = part.icon;
  return (
    <li className="border-t border-espresso/15 pt-5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-full bg-lacquer-soft text-lacquer">
          <Icon className="size-4" aria-hidden />
        </span>
        <h3 className="text-lg font-extrabold tracking-[-0.03em]">{part.title}</h3>
      </div>
      <p className="mt-2.5 text-[15px] leading-relaxed text-smoke">{part.body}</p>
      {part.addon ? (
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-lacquer">With the booking add-on</p>
      ) : null}
    </li>
  );
}

const CHECKLIST: [string, boolean][] = [
  ["Add your address and contact details", true],
  ["Write your headline and add a main photo", true],
  ["Add your services and prices", true],
  ["Set your opening hours", true],
  ["Introduce your team", false],
  ["Set up booking", false],
];

const SIDEBAR = ["Overview", "Appointments", "Customers", "Booking", "Discounts", "Website", "Services", "Team", "Messages"];

function DashboardOverview() {
  return (
    <div className="flex bg-white text-[11px] text-[#1f1a17]">
      <div className="hidden w-36 shrink-0 border-r border-black/5 bg-[#fafafa] px-3 py-4 sm:block">
        <p className="px-1.5 text-xs font-semibold">Your salon</p>
        <ul className="mt-4 grid gap-0.5">
          {SIDEBAR.map((item) => (
            <li key={item} className={`rounded-md px-1.5 py-1 ${item === "Overview" ? "bg-black/[0.06] font-semibold" : "text-black/55"}`}>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="min-w-0 flex-1 space-y-3 p-4">
        <p className="text-[15px] font-semibold">Overview</p>
        <div className="rounded-lg border border-black/[0.07] p-3">
          <p className="text-xs font-semibold">Set up your site</p>
          <ul className="mt-2 grid gap-1.5">
            {CHECKLIST.map(([label, done]) => (
              <li key={label} className="flex items-center gap-2">
                <span
                  className={`flex size-3.5 shrink-0 items-center justify-center rounded-full ${
                    done ? "bg-[#1f1a17] text-white" : "border border-black/20"
                  }`}
                >
                  {done ? <Check className="size-2.5" strokeWidth={3} /> : null}
                </span>
                <span className={done ? "text-black/45 line-through" : ""}>{label}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-black/[0.07] p-3">
            <p className="text-xs font-semibold">Your account manager</p>
            <p className="mt-1.5 leading-snug text-black/55">Here to help you get set up and keep your site running smoothly.</p>
            <p className="mt-2 inline-flex rounded-md bg-[#1f1a17] px-2 py-1 font-medium text-white">Chat</p>
          </div>
          <div className="rounded-lg border border-black/[0.07] p-3">
            <p className="text-xs font-semibold">Messages</p>
            <p className="mt-1.5 leading-snug text-black/55">No new messages</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PlatformMap() {
  return (
    <div className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-[1fr_minmax(0,1.5fr)_1fr] lg:items-center lg:gap-10">
      <ul className="order-2 grid gap-7 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
        {LEFT.map((part) => (
          <PartItem key={part.title} part={part} />
        ))}
      </ul>
      <div aria-hidden className="order-1 lg:order-2">
        <BrowserFrame address="dashboard.glamsitestudio.com">
          <DashboardOverview />
        </BrowserFrame>
      </div>
      <ul className="order-3 grid gap-7 sm:grid-cols-2 lg:grid-cols-1">
        {RIGHT.map((part) => (
          <PartItem key={part.title} part={part} />
        ))}
      </ul>
    </div>
  );
}
