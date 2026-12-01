import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEFAULT_BOOKING_RULES, safeTimeZone, weeklyBlocksFor, type BookingRules } from "@glamsite/shared/booking";
import { demoSiteData } from "@glamsite/shared/demo";
import { sectionText } from "@glamsite/shared/site-content";
import { getTemplate, isTemplateId } from "@glamsite/shared/templates";
import type { StaffMember } from "@glamsite/shared/types";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { BookingFrame } from "@/components/booking/BookingFrame";
import { ownerSignupHref } from "@/components/marketing/nav";

type Props = { params: { template: string }; searchParams: { service?: string; staff?: string } };

/**
 * Booking rules for every demo: the platform defaults, plus a 50% deposit and
 * a policy to agree to, so visitors see the payment step a real salon would use.
 */
const DEMO_RULES: BookingRules = {
  ...DEFAULT_BOOKING_RULES,
  paymentPolicy: "deposit_50",
  policyText:
    "A 50% deposit secures your appointment and comes off the price on the day. Cancel at least 24 hours ahead for a full refund; later cancellations and no-shows lose the deposit.",
};

export function generateMetadata({ params }: Props): Metadata {
  if (!isTemplateId(params.template)) return { title: "Template not found" };
  return {
    title: `Book · ${getTemplate(params.template).name} template demo · Glam Site Studios`,
    robots: { index: false },
  };
}

/**
 * The real booking flow on a template's demo salon. Times are generated in
 * the browser; nothing is booked, paid for or emailed (see BookingFlow `demo`).
 */
export default function DemoBookPage({ params, searchParams }: Props) {
  if (!isTemplateId(params.template)) notFound();
  const template = getTemplate(params.template);
  const { business, categories, services, staff, hours } = demoSiteData(template.id);
  const homeHref = `/demo/${template.id}`;

  const bookable = services.filter((service) => service.isVisible && service.isBookable);
  // Demos without a team are one-person businesses: book with the owner, and skip the staff step.
  const team: Pick<StaffMember, "id" | "name" | "role" | "photoUrl" | "isBookable" | "serviceIds">[] = staff.some(
    (person) => person.isBookable
  )
    ? staff.filter((person) => person.isBookable)
    : [{ id: "demo-owner", name: business.name, role: "", photoUrl: "", isBookable: true, serviceIds: [] }];

  return (
    <>
      <div className="bg-neutral-900 px-4 py-2 text-center text-xs text-white">
        Demo booking for the <strong>{template.name}</strong> template. Nothing is booked or paid for.{" "}
        <a href={homeHref} className="underline underline-offset-2">
          Back to the demo
        </a>
      </div>
      <BookingFrame business={business} homeHref={homeHref}>
        <BookingFlow
          slug={business.slug}
          businessName={business.name}
          currency={business.currency}
          categories={categories}
          services={bookable}
          staff={team.map((person) => ({
            id: person.id,
            name: person.name,
            role: person.role,
            photoUrl: person.photoUrl,
            isBookable: person.isBookable,
            serviceIds: person.serviceIds,
          }))}
          policyText={DEMO_RULES.policyText}
          cancellationNoticeHours={DEMO_RULES.cancellationNoticeHours}
          autoConfirm={DEMO_RULES.autoConfirm}
          paymentPolicy={DEMO_RULES.paymentPolicy}
          depositFixedCents={DEMO_RULES.depositFixedCents}
          homeHref={homeHref}
          manageBase={`${homeHref}/book`}
          initialServiceId={searchParams.service}
          initialStaffId={searchParams.staff}
          bookingHeading={sectionText(business.content, "booking", "heading", "Book an appointment")}
          demo={{
            timeZone: safeTimeZone(business.timezone),
            rules: DEMO_RULES,
            schedules: team.map((person) => ({ staffId: person.id, blocks: weeklyBlocksFor(person.id, [], hours) })),
            signupHref: ownerSignupHref(),
          }}
        />
      </BookingFrame>
    </>
  );
}
