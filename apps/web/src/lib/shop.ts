import type Stripe from "stripe";
import { salonPaymentIntentData } from "@glamsite/shared/billing";
import { businessFromRow, orderFromRow, orderItemFromRow } from "@glamsite/shared/mappers";
import { siteLink } from "@glamsite/shared/domain";
import { getStripe, onSalonAccount, stripeObjectId } from "@glamsite/shared/stripe";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { getWebUrl } from "@glamsite/shared/supabase/env";
import type { Business, Order, OrderItem } from "@glamsite/shared/types";

export type CheckoutItem = { productId: string; quantity: number };

export type CheckoutOutcome = { ok: true; url: string } | { ok: false; error: string; status: number };

/**
 * A client checks out their basket on a live site. Mirrors createBooking's
 * Connect direct-charge pattern (apps/web/src/lib/booking.ts) -- same
 * admin-client write path (visitors have no Supabase session), same
 * salonPaymentIntentData on the salon's own account, same metadata-routed webhook.
 */
export async function createOrderCheckout(slug: string, items: CheckoutItem[]): Promise<CheckoutOutcome> {
  if (!items.length) return { ok: false, error: "Your basket is empty.", status: 400 };

  const admin = createAdminClient();
  const { data: businessRow, error: businessError } = await admin
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .eq("status", "live")
    .maybeSingle();
  if (businessError || !businessRow) return { ok: false, error: "This shop isn't available right now.", status: 404 };
  const business = businessFromRow(businessRow);

  const { data: billing } = await admin
    .from("business_billing")
    .select("stripe_connect_account_id, stripe_connect_charges_enabled")
    .eq("business_id", business.id)
    .maybeSingle();
  const connectAccountId = billing?.stripe_connect_account_id as string | null;
  const chargesEnabled = Boolean(billing?.stripe_connect_charges_enabled);
  if (!connectAccountId || !chargesEnabled) {
    return { ok: false, error: "This shop isn't ready to accept payments yet.", status: 400 };
  }

  const productIds = [...new Set(items.map((item) => item.productId))];
  const { data: productRows, error: productsError } = await admin
    .from("products")
    .select("id, name, price_cents")
    .eq("business_id", business.id)
    .eq("is_active", true)
    .in("id", productIds);
  if (productsError) return { ok: false, error: "Couldn't load your basket. Please try again.", status: 500 };

  const productsById = new Map((productRows ?? []).map((row) => [row.id as string, row]));
  const lines = items
    .map((item) => {
      const product = productsById.get(item.productId);
      const quantity = Math.max(1, Math.min(20, Math.round(item.quantity)));
      return product ? { productId: product.id as string, name: product.name as string, priceCents: product.price_cents as number, quantity } : null;
    })
    .filter((line): line is { productId: string; name: string; priceCents: number; quantity: number } => line !== null);
  if (lines.length !== productIds.length) {
    return { ok: false, error: "One of the items in your basket is no longer available.", status: 400 };
  }

  const totalCents = lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0);
  if (totalCents <= 0) return { ok: false, error: "Your basket total must be more than zero.", status: 400 };

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      business_id: business.id,
      status: "pending",
      subtotal_cents: totalCents,
      total_cents: totalCents,
      currency: business.currency,
    })
    .select("id")
    .single();
  if (orderError || !order) {
    console.error("[shop] order insert failed", orderError);
    return { ok: false, error: "Couldn't start checkout. Please try again.", status: 500 };
  }
  const orderId = order.id as string;

  const { error: itemsError } = await admin.from("order_items").insert(
    lines.map((line) => ({
      order_id: orderId,
      business_id: business.id,
      product_id: line.productId,
      name_snapshot: line.name,
      price_cents_snapshot: line.priceCents,
      quantity: line.quantity,
    }))
  );
  if (itemsError) {
    console.error("[shop] order_items insert failed", itemsError);
    return { ok: false, error: "Couldn't start checkout. Please try again.", status: 500 };
  }

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        line_items: lines.map((line) => ({
          price_data: {
            currency: business.currency.toLowerCase(),
            product_data: { name: line.name },
            unit_amount: line.priceCents,
          },
          quantity: line.quantity,
        })),
        payment_intent_data: salonPaymentIntentData(totalCents),
        metadata: { orderId },
        success_url: siteLink(business, `/shop/confirmation/${orderId}?session_id={CHECKOUT_SESSION_ID}`, getWebUrl()),
        cancel_url: siteLink(business, "/#shop", getWebUrl()),
      },
      onSalonAccount(connectAccountId)
    );
    if (!session.url) throw new Error("Checkout session has no url");
    await admin
      .from("orders")
      .update({ stripe_checkout_session_id: session.id, stripe_payment_intent_id: stripeObjectId(session.payment_intent) })
      .eq("id", orderId);
    return { ok: true, url: session.url };
  } catch (error) {
    console.error("[shop] Connect checkout session failed", error);
    await admin.from("orders").update({ status: "cancelled" }).eq("id", orderId);
    return { ok: false, error: "Couldn't start payment. Please try again.", status: 500 };
  }
}

/**
 * A client paid for their basket via Checkout on the salon's connected
 * account. Idempotent -- safe to call from both the webhook (source of
 * truth) and the confirmation page's own post-redirect check, same
 * reasoning as confirmBookingPayment.
 */
export async function confirmOrderPayment(session: Stripe.Checkout.Session): Promise<void> {
  const orderId = session.metadata?.orderId;
  if (!orderId) return;

  const admin = createAdminClient();
  const { data: order, error } = await admin.from("orders").select("status").eq("id", orderId).maybeSingle();
  if (error || !order) {
    console.error("[shop] payment confirm: order not found", orderId, error);
    return;
  }
  if (order.status !== "pending") return; // already confirmed, or cancelled -- don't resurrect it

  const { error: updateError } = await admin
    .from("orders")
    .update({
      status: "paid",
      client_email: session.customer_details?.email ?? "",
      client_name: session.customer_details?.name ?? "",
      stripe_payment_intent_id: stripeObjectId(session.payment_intent),
    })
    .eq("id", orderId);
  if (updateError) console.error("[shop] order payment update failed", updateError);
}

/**
 * For the confirmation page: a client has no account, so this is gated only
 * by knowing the order id (from Checkout's success_url) and the business
 * slug matching -- the same exposure as any ecommerce order-confirmation
 * page, nothing from the owner's dashboard.
 */
export async function getOrderById(
  orderId: string,
  slug: string
): Promise<{ order: Order; items: OrderItem[]; business: Business } | null> {
  const admin = createAdminClient();
  const { data: orderRow } = await admin.from("orders").select("*, businesses!inner(slug)").eq("id", orderId).maybeSingle();
  if (!orderRow || (orderRow.businesses as { slug: string } | null)?.slug !== slug) return null;

  const [{ data: businessRow }, { data: itemRows }] = await Promise.all([
    admin.from("businesses").select("*").eq("id", orderRow.business_id as string).maybeSingle(),
    admin.from("order_items").select("*").eq("order_id", orderId),
  ]);
  if (!businessRow) return null;

  return {
    order: orderFromRow(orderRow),
    items: (itemRows ?? []).map(orderItemFromRow),
    business: businessFromRow(businessRow),
  };
}
