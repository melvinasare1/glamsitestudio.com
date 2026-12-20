import type { ServerClient } from "@/lib/business";

/** Premium templates this business has bought (owner's client; RLS scopes it). */
export async function ownedTemplateIds(supabase: ServerClient, businessId: string): Promise<string[]> {
  const { data, error } = await supabase.from("template_purchases").select("template_id").eq("business_id", businessId);
  if (error) console.error("[dashboard] read template purchases failed", error);
  return (data ?? []).map((row) => String(row.template_id));
}
