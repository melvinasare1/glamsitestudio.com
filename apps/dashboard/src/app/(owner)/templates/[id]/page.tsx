import { notFound } from "next/navigation";
import { getWebUrl } from "@glamsite/shared/supabase/env";
import { isDashboardTemplateId, isTemplateId } from "@glamsite/shared/templates";
import { PageBody, PageHeader } from "@/components/page";
import { createClient } from "@glamsite/shared/supabase/server";
import { requireBusiness } from "@/lib/business";
import { ownedTemplateIds } from "@/lib/template-purchases";
import { TemplatePreviewDetailsScreen } from "./template-preview-details-screen";

export const dynamic = "force-dynamic";

export default async function TemplateDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ purchase?: string; session_id?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  if (!isTemplateId(id)) notFound();

  const { business } = await requireBusiness();
  if (!isDashboardTemplateId(id) && id !== business.templateId) notFound();
  const owned = await ownedTemplateIds(await createClient(), business.id);
  const purchase =
    query.purchase === "done" && query.session_id
      ? ({ status: "done", sessionId: query.session_id } as const)
      : query.purchase === "cancelled"
        ? ({ status: "cancelled" } as const)
        : undefined;
  return (
    <>
      <PageHeader title="Templates" />
      <PageBody className="max-w-6xl">
        <TemplatePreviewDetailsScreen
          templateId={id}
          currentTemplateId={business.templateId}
          demoBaseUrl={getWebUrl()}
          owned={owned.includes(id)}
          purchase={purchase}
        />
      </PageBody>
    </>
  );
}
