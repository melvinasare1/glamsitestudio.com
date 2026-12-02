import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoSiteData } from "@glamsite/shared/demo";
import { TEMPLATES, getTemplate, isTemplateId } from "@glamsite/shared/templates";
import { SiteRenderer } from "@/templates";

/** The demo bar sits outside any template, where no font variable is set. */
const DEMO_BAR_FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Props = { params: { template: string } };

export function generateStaticParams() {
  return TEMPLATES.map((template) => ({ template: template.id }));
}

export function generateMetadata({ params }: Props): Metadata {
  if (!isTemplateId(params.template)) return { title: "Template not found" };
  return {
    title: `${getTemplate(params.template).name} template demo · Glam Site Studios`,
    robots: { index: false },
  };
}

/** Live preview of a template with demo content, linked from the template gallery. */
export default function DemoPage({ params }: Props) {
  if (!isTemplateId(params.template)) notFound();
  const template = getTemplate(params.template);
  const data = demoSiteData(template.id);
  // Every Book button in the demo opens the real booking flow on demo data.
  const business = { ...data.business, bookingMode: "link" as const, bookingUrl: `/demo/${template.id}/book` };
  return (
    <>
      <div className="bg-neutral-900 px-4 py-2 text-center text-xs text-white" style={{ fontFamily: DEMO_BAR_FONT }}>
        You&apos;re viewing the <strong>{template.name}</strong> template with demo content.{" "}
        <a href="/" className="underline underline-offset-2">
          Back to Glam Site Studios
        </a>
      </div>
      <SiteRenderer data={{ ...data, business }} demo />
    </>
  );
}
