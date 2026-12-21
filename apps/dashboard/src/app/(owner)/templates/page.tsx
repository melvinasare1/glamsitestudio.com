import { getWebUrl } from "@glamsite/shared/supabase/env";
import { PageBody, PageHeader } from "@/components/page";
import { createClient } from "@glamsite/shared/supabase/server";
import { requireBusiness } from "@/lib/business";
import { ownedTemplateIds } from "@/lib/template-purchases";
import { TemplateGallery } from "./template-gallery";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const { business } = await requireBusiness();
  const owned = await ownedTemplateIds(await createClient(), business.id);
  return (
    <>
      <PageHeader
        title="Templates"
        description="Your design. Switch any time: your text, photos, services and team stay as they are."
      />
      <PageBody className="max-w-6xl">
        <TemplateGallery templateId={business.templateId} demoBaseUrl={getWebUrl()} ownedTemplateIds={owned} />
      </PageBody>
    </>
  );
}
