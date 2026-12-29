import { orderFromRow, orderItemFromRow } from "@glamsite/shared/mappers";
import { templateShowsSection } from "@glamsite/shared/templates";
import { createClient } from "@glamsite/shared/supabase/server";
import { PageBody, PageHeader } from "@/components/page";
import { requireBusiness } from "@/lib/business";
import { notFound } from "next/navigation";
import { OrdersManager } from "./orders-manager";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const { business } = await requireBusiness();
  // Only templates with a shop sell products.
  if (!templateShowsSection(business.templateId, "shop")) notFound();
  const supabase = await createClient();
  const [orders, items] = await Promise.all([
    supabase.from("orders").select("*").eq("business_id", business.id).order("created_at", { ascending: false }),
    supabase.from("order_items").select("*").eq("business_id", business.id),
  ]);

  const itemsByOrder: Record<string, ReturnType<typeof orderItemFromRow>[]> = {};
  for (const row of items.data ?? []) {
    const item = orderItemFromRow(row);
    (itemsByOrder[item.orderId] ??= []).push(item);
  }

  return (
    <>
      <PageHeader title="Orders" description="Purchases made through your shop, paid straight into your connected Stripe account." />
      <PageBody>
        <OrdersManager orders={(orders.data ?? []).map(orderFromRow)} itemsByOrder={itemsByOrder} currency={business.currency} />
      </PageBody>
    </>
  );
}
