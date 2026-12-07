import { Gift, Megaphone, MessageCircle, Star } from "lucide-react";
import { eyebrow, primaryButton } from "./brand";

/*
 * Optional tools a business can add on top of its plan as it grows. No
 * prices here and no per-tool checkout: the button starts the owner on
 * Glam Site Studios, and add-ons are bought from the dashboard once each has
 * a real price in shared/billing (docs/follow-ups.md).
 */

const ADD_ONS = [
  { icon: MessageCircle, title: "SMS & Reminders", body: "Appointment reminders and client notifications." },
  { icon: Star, title: "Reviews & Reputation", body: "Automated review requests and reputation tools." },
  { icon: Megaphone, title: "Marketing Campaigns", body: "Promotions and client re-engagement campaigns." },
  { icon: Gift, title: "Loyalty & Rewards", body: "Reward returning clients and encourage referrals." },
] as const;

export function AddOns({ signupHref }: { signupHref: string }) {
  return (
    <div id="add-ons" className="mt-16 scroll-mt-20 border-t border-espresso/10 pt-14 lg:mt-20 lg:pt-16">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className={eyebrow}>Optional add-ons</p>
          <h3 className="mt-3 text-2xl font-extrabold uppercase tracking-[-0.01em] md:text-3xl">Make more of your website</h3>
          <p className="mt-4 text-[15px] leading-relaxed text-smoke md:text-base">
            Your website comes with everything you need to get started. Add more tools whenever you need them.
          </p>
        </div>
        <a href={signupHref} className={`${primaryButton} shrink-0 self-start px-7 py-3.5 text-[15px] lg:self-auto`}>
          Get started for $1
        </a>
      </div>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {ADD_ONS.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex flex-col rounded-[0.35rem] border border-espresso/12 bg-white p-6 md:p-7">
            <span className="flex size-10 items-center justify-center rounded-full bg-lacquer-soft text-lacquer">
              <Icon className="size-[1.1rem]" aria-hidden />
            </span>
            <h4 className="mt-5 text-lg font-extrabold tracking-[-0.03em]">{title}</h4>
            <p className="mt-1.5 text-[15px] leading-relaxed text-smoke">{body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
