"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, Check, ChevronLeft, CreditCard, Tag, User } from "lucide-react";
import { formatDayLong, formatDayNumber, type ShowcaseDates } from "@glamsite/shared/booking";
import { demoSiteData } from "@glamsite/shared/demo";
import { formatDuration, formatMoney, formatServicePrice } from "@glamsite/shared/format";
import { sectionItems, sectionText } from "@glamsite/shared/site-content";
import type { Service, StaffMember } from "@glamsite/shared/types";
import { BrowserFrame, PhoneFrame } from "./DeviceFrames";
import { SitePreview } from "./SitePreview";

/*
 * The booking story on the home page. Every screen is drawn from the real
 * booking flow (apps/web/src/components/booking/BookingFlow.tsx: its steps,
 * headings and buttons) and the dashboard's Appointments board, filled with
 * the Atelier template's demo salon, "Carmine". Nothing here books or
 * fetches: it is a picture of the product, so the stage is aria-hidden and
 * the step text carries the meaning.
 */

const demo = demoSiteData("atelier");
const BRAND = sectionText(demo.business.content, "brand", "primaryColor", "#9a1628");
const CURRENCY = demo.business.currency;
const byId = (id: string) => demo.services.find((service) => service.id === id);
const MENU = ["at-bl1", "at-bl2", "at-bl4", "at-col3"].map(byId).filter((s): s is Service => Boolean(s));
const CHOSEN = MENU[0];
const STYLISTS = demo.staff.slice(0, 4);
const CHOSEN_STYLIST = STYLISTS.find((person) => person.role.toLowerCase().includes("balayage")) ?? STYLISTS[0];
const CLIENTS = sectionItems(demo.business.content, "reviews", "items").map((review) => String(review.name ?? ""));
const DEPOSIT_CENTS = 5000;

type Step = { key: string; title: string; body: string };

const STEPS: Step[] = [
  {
    key: "site",
    title: "They find you",
    body: "Clients tap the link in your Instagram bio and land on your website: your prices, your work, and a Book button on every screen.",
  },
  {
    key: "service",
    title: "They choose a treatment",
    body: "Your full menu, grouped the way you work, with times and prices. No calls, no DMs asking how much.",
  },
  {
    key: "staff",
    title: "They choose who they see",
    body: "A favourite stylist, or anyone available. Each person only shows for the treatments they do.",
  },
  {
    key: "time",
    title: "They pick a time that's really free",
    body: "Times come from your hours, each person's rota, time off and the length of the treatment. Two clients can never take the same slot.",
  },
  {
    key: "details",
    title: "They pay a deposit, if you want one",
    body: "Take a deposit or full payment through your own Stripe account, or let clients pay in the salon. The money goes to you.",
  },
  {
    key: "done",
    title: "They're booked in",
    body: "A confirmation email, add to calendar, and a private link to view or cancel up to your cut-off. Deposits refund automatically when they cancel in time.",
  },
  {
    key: "dashboard",
    title: "And it's on your dashboard",
    body: "See the week for each person, confirm requests, mark no-shows, record payments and refund from the appointment itself.",
  },
];

/** `dates` comes from the server page (showcaseDates) so the picture always shows upcoming days. */
export function BookingShowcase({ dates }: { dates: ShowcaseDates }) {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    stepRefs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-14 lg:mt-4 lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
      <ol className="grid gap-16 lg:block">
        {STEPS.map((step, index) => (
          <li
            key={step.key}
            ref={(node) => {
              stepRefs.current[index] = node;
            }}
            data-index={index}
            className="lg:flex lg:min-h-[78vh] lg:items-center"
          >
            <div
              className={`transition-opacity duration-500 lg:max-w-md ${
                active === index ? "lg:opacity-100" : "lg:opacity-35"
              }`}
            >
              <p className="font-editorial text-3xl italic leading-none text-champagne">0{index + 1}</p>
              <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.035em] text-ivory sm:text-3xl">{step.title}</h3>
              <p className="mt-3 max-w-md text-base leading-relaxed text-ivory/70">{step.body}</p>
            </div>
            <div aria-hidden className="mt-8 lg:hidden">
              <Stage stepKey={step.key} dates={dates} />
            </div>
          </li>
        ))}
      </ol>

      <div aria-hidden className="hidden lg:block">
        <div className="sticky top-[calc(50vh-19rem)] flex h-[38rem] items-center justify-center">
          {STEPS.map((step, index) => (
            <div
              key={step.key}
              className={`absolute inset-0 flex items-center justify-center transition-[opacity,transform] duration-500 ease-out ${
                active === index ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
              }`}
            >
              <Stage stepKey={step.key} dates={dates} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stage({ stepKey, dates }: { stepKey: string; dates: ShowcaseDates }) {
  if (stepKey === "dashboard") {
    return (
      <div className="w-full max-w-[40rem]">
        <BrowserFrame address="dashboard.glamsitestudio.com/appointments">
          <DashboardWeek dates={dates} />
        </BrowserFrame>
      </div>
    );
  }
  return (
    <PhoneFrame className="mx-auto w-[16.5rem] sm:w-[17.5rem]">
      {stepKey === "site" ? (
        <div className="absolute inset-0">
          <SitePreview templateId="atelier" viewportWidth={390} viewportHeight={780} sizes="280px" />
        </div>
      ) : (
        <BookingScreen stepKey={stepKey} dates={dates} />
      )}
    </PhoneFrame>
  );
}

const STEP_LABELS = ["Service", "Staff", "Time", "Details"];
const STEP_INDEX: Record<string, number> = { service: 0, staff: 1, time: 2, details: 3, done: 4 };

/** A phone-sized booking screen at 390px wide, scaled down to fit the frame. */
function BookingScreen({ stepKey, dates }: { stepKey: string; dates: ShowcaseDates }) {
  const current = STEP_INDEX[stepKey] ?? 0;
  return (
    <div className="absolute inset-0 flex flex-col bg-[#FAF9F7] pt-9 text-[11px] text-[#1f1a17]">
      <div className="flex items-center justify-between border-b border-black/5 bg-white px-4 pb-2.5">
        <span className="flex items-center gap-1 text-[10px] text-black/50">
          <ChevronLeft className="size-3" /> Back
        </span>
        <span className="font-editorial text-[15px] italic">{demo.business.name}</span>
        <span className="w-8" />
      </div>
      {stepKey !== "done" ? (
        <div className="flex gap-1 px-4 pt-3">
          {STEP_LABELS.map((label, index) => (
            <div key={label} className="flex-1">
              <div className="h-[3px] rounded-full" style={{ backgroundColor: index <= current ? BRAND : "rgba(0,0,0,0.08)" }} />
              <p className={`mt-1 text-[8.5px] ${index === current ? "font-semibold" : "text-black/40"}`}>{label}</p>
            </div>
          ))}
        </div>
      ) : null}
      <div className="flex-1 overflow-hidden px-4 pt-4">
        {stepKey === "service" ? <ServiceStep /> : null}
        {stepKey === "staff" ? <StaffStep /> : null}
        {stepKey === "time" ? <TimeStep dates={dates} /> : null}
        {stepKey === "details" ? <DetailsStep /> : null}
        {stepKey === "done" ? <DoneStep dates={dates} /> : null}
      </div>
    </div>
  );
}

function ServiceStep() {
  return (
    <>
      <p className="text-[14px] font-semibold">Choose a service</p>
      <p className="mt-3 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-black/45">Balayage &amp; blonde</p>
      <ul className="mt-2 grid gap-1.5">
        {MENU.map((service) => (
          <li
            key={service.id}
            className="flex items-center justify-between rounded-lg border bg-white px-3 py-2.5"
            style={{ borderColor: service.id === CHOSEN?.id ? BRAND : "rgba(0,0,0,0.08)" }}
          >
            <span>
              <span className="block font-semibold">{service.name}</span>
              <span className="text-[9.5px] text-black/50">{formatDuration(service.durationMinutes)}</span>
            </span>
            <span className="font-semibold">{formatServicePrice(service, CURRENCY)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Avatar({ person, size = 30 }: { person: StaffMember; size?: number }) {
  const initials = person.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
  return person.photoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- tiny decorative avatar inside a scaled mock
    <img src={`${person.photoUrl}&w=96&h=96&q=60`} alt="" loading="lazy" decoding="async" className="rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span
      className="flex items-center justify-center rounded-full text-[9px] font-semibold text-white"
      style={{ width: size, height: size, backgroundColor: BRAND }}
    >
      {initials}
    </span>
  );
}

function StaffStep() {
  return (
    <>
      <p className="text-[14px] font-semibold">Who would you like to see?</p>
      <ul className="mt-3 grid gap-1.5">
        <li className="flex items-center gap-2.5 rounded-lg border border-black/[0.08] bg-white px-3 py-2.5">
          <span className="flex size-[30px] items-center justify-center rounded-full bg-black/5">
            <User className="size-3.5 text-black/50" />
          </span>
          <span className="font-semibold">Anyone available</span>
        </li>
        {STYLISTS.map((person) => (
          <li
            key={person.id}
            className="flex items-center gap-2.5 rounded-lg border bg-white px-3 py-2"
            style={{ borderColor: person.id === CHOSEN_STYLIST?.id ? BRAND : "rgba(0,0,0,0.08)" }}
          >
            <Avatar person={person} />
            <span>
              <span className="block font-semibold">{person.name}</span>
              <span className="text-[9.5px] text-black/50">{person.role}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

const TIMES = { Morning: ["9:00am", "9:30am", "10:00am"], Afternoon: ["12:30pm", "1:00pm"] };

function TimeStep({ dates }: { dates: ShowcaseDates }) {
  return (
    <>
      <p className="text-[14px] font-semibold">Pick a time</p>
      <div className="mt-3 grid grid-cols-5 gap-1">
        {dates.pickerDays.map((ymd) => {
          const [day, n] = formatDayNumber(ymd).split(" ");
          return (
          <span
            key={ymd}
            className="rounded-lg border px-1 py-1.5 text-center"
            style={
              ymd === dates.booked
                ? { backgroundColor: BRAND, borderColor: BRAND, color: "white" }
                : { borderColor: "rgba(0,0,0,0.08)", backgroundColor: "white" }
            }
          >
            <span className="block text-[8.5px] opacity-70">{day}</span>
            <span className="block text-[12px] font-semibold">{n}</span>
          </span>
          );
        })}
      </div>
      {Object.entries(TIMES).map(([part, times]) => (
        <div key={part} className="mt-3.5">
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.1em] text-black/45">{part}</p>
          <div className="mt-1.5 grid grid-cols-3 gap-1">
            {times.map((time) => (
              <span
                key={time}
                className="rounded-lg border py-2 text-center font-medium"
                style={
                  time === "10:00am"
                    ? { backgroundColor: BRAND, borderColor: BRAND, color: "white" }
                    : { borderColor: "rgba(0,0,0,0.08)", backgroundColor: "white" }
                }
              >
                {time}
              </span>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function DetailsStep() {
  return (
    <>
      <p className="text-[14px] font-semibold">Your details</p>
      <div className="mt-3 grid gap-1.5">
        {[
          ["Name", CLIENTS[1] ?? "Grace M."],
          ["Email", "you@example.com"],
          ["Phone", "Mobile number"],
        ].map(([label, value]) => (
          <div key={label}>
            <p className="text-[8.5px] text-black/50">{label}</p>
            <p className="mt-0.5 rounded-md border border-black/[0.08] bg-white px-2.5 py-1.5 text-black/70">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2 rounded-lg px-2.5 py-2" style={{ backgroundColor: `${BRAND}12` }}>
        <CreditCard className="mt-px size-3 shrink-0" style={{ color: BRAND }} />
        <p className="text-[9.5px] leading-snug">
          A {formatMoney(DEPOSIT_CENTS, CURRENCY)} deposit is required to secure your booking.
        </p>
      </div>
      <p className="mt-3 rounded-full py-2.5 text-center text-[11px] font-semibold text-white" style={{ backgroundColor: BRAND }}>
        Book appointment
      </p>
    </>
  );
}

function DoneStep({ dates }: { dates: ShowcaseDates }) {
  return (
    <div className="pt-4 text-center">
      <span className="mx-auto flex size-11 items-center justify-center rounded-full text-white" style={{ backgroundColor: BRAND }}>
        <Check className="size-5" strokeWidth={2.5} />
      </span>
      <p className="mt-3 font-editorial text-[20px] leading-tight">You&apos;re booked in!</p>
      <p className="mt-1 text-[9.5px] text-black/50">We&apos;ve sent a confirmation to your email.</p>
      <dl className="mt-4 grid gap-2 rounded-lg bg-white p-3 text-left">
        <SummaryRow icon={Calendar}>{formatDayLong(dates.booked, "en-US")} at 10:00am</SummaryRow>
        {CHOSEN ? (
          <SummaryRow icon={Tag}>
            {CHOSEN.name} · {formatDuration(CHOSEN.durationMinutes)}
          </SummaryRow>
        ) : null}
        {CHOSEN_STYLIST ? <SummaryRow icon={User}>With {CHOSEN_STYLIST.name}</SummaryRow> : null}
        {CHOSEN ? (
          <SummaryRow icon={Tag}>
            {formatServicePrice(CHOSEN, CURRENCY)} ({formatMoney(DEPOSIT_CENTS, CURRENCY)} deposit paid)
          </SummaryRow>
        ) : null}
      </dl>
      <p className="mt-3 rounded-lg border border-black/10 bg-white py-2 font-medium">Add to calendar</p>
      <p className="mt-1.5 rounded-lg border border-black/10 bg-white py-2 font-medium">View or cancel booking</p>
    </div>
  );
}

function SummaryRow({ icon: Icon, children }: { icon: typeof Calendar; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-px size-3 shrink-0 text-black/45" />
      <span>{children}</span>
    </div>
  );
}

const SIDEBAR = ["Overview", "Appointments", "Customers", "Booking", "Website", "Services", "Team"];

/** The owner's view: the dashboard's Appointments week for one person, with the new booking on Saturday. */
function DashboardWeek({ dates }: { dates: ShowcaseDates }) {
  const otherServices = ["at-bl2", "at-bl4", "at-col3", "at-bl3"].map(byId).filter((s): s is Service => Boolean(s));
  const others = [
    { day: 0, top: 12, h: 34, service: otherServices[0], client: CLIENTS[2] },
    { day: 1, top: 52, h: 18, service: otherServices[1], client: CLIENTS[3] },
    { day: 2, top: 22, h: 18, service: otherServices[2], client: CLIENTS[0] },
    { day: 3, top: 40, h: 46, service: otherServices[3], client: CLIENTS[2] },
  ];
  return (
    <div className="flex h-[22rem] bg-white text-[10px] text-[#1f1a17]">
      <div className="hidden w-32 shrink-0 border-r border-black/5 bg-[#fafafa] px-2.5 py-3 sm:block">
        <p className="px-1.5 text-[11px] font-semibold">{demo.business.name}</p>
        <ul className="mt-3 grid gap-0.5">
          {SIDEBAR.map((item) => (
            <li
              key={item}
              className={`rounded-md px-1.5 py-1 ${item === "Appointments" ? "bg-black/[0.06] font-semibold" : "text-black/55"}`}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="min-w-0 flex-1 p-3.5">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold">Appointments</p>
          <div className="flex gap-1">
            {STYLISTS.slice(0, 3).map((person) => (
              <span
                key={person.id}
                className={`rounded-full px-2 py-0.5 ${person.id === CHOSEN_STYLIST?.id ? "bg-[#1f1a17] text-white" : "bg-black/5 text-black/60"}`}
              >
                {person.name.split(" ")[0]}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-3 grid h-[17.5rem] grid-cols-5 gap-1.5">
          {dates.ownerWeek.map((ymd, index) => (
            <div key={ymd} className="relative rounded-md bg-[#fafafa]">
              <p className="border-b border-black/5 px-1.5 py-1 text-[9px] font-semibold text-black/55">{formatDayNumber(ymd)}</p>
              {others
                .filter((item) => item.day === index && item.service)
                .map((item) => (
                  <div
                    key={item.service!.id}
                    className="absolute inset-x-1 rounded border-l-2 bg-black/[0.04] px-1.5 py-1"
                    style={{ top: `${item.top}%`, height: `${item.h}%`, borderColor: "rgba(31,26,23,0.35)" }}
                  >
                    <p className="truncate font-semibold">{item.service!.name}</p>
                    <p className="truncate text-black/50">{item.client}</p>
                  </div>
                ))}
              {index === 4 && CHOSEN ? (
                <div
                  className="absolute inset-x-1 top-[14%] h-[52%] rounded border-l-2 px-1.5 py-1 shadow-[0_6px_16px_-8px_rgba(0,0,0,0.35)]"
                  style={{ borderColor: BRAND, backgroundColor: `${BRAND}14` }}
                >
                  <p className="text-[8px] font-semibold uppercase tracking-[0.08em]" style={{ color: BRAND }}>
                    New
                  </p>
                  <p className="font-semibold leading-tight">{CHOSEN.name}</p>
                  <p className="text-black/55">{CLIENTS[1]}</p>
                  <p className="mt-1 text-black/55">10:00am</p>
                  <p className="mt-1 inline-block rounded-full bg-white px-1.5 py-px text-[8.5px] font-semibold">Deposit paid</p>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
