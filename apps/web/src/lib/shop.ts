import type Stripe from "stripe";
import { salonPaymentIntentData } from "@glamsite/shared/billing";
import { buildQuote, sameLines, type CheckoutDetails, type CheckoutItem, type Quote } from "@glamsite/shared/checkout";
import { businessFromRow, orderFromRow, orderItemFromRow, productFromRow } from "@glamsite/shared/mappers";
import { isReservedSlug, siteLink } from "@glamsite/shared/domain";
import { lookImage } from "@glamsite/shared/shop";
import { getStripe, onSalonAccount, stripeObjectId } from "@glamsite/shared/stripe";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { getWebUrl } from "@glamsite/shared/supabase/env";
import type { Business, Order, OrderItem } from "@glamsite/shared/types";

type CheckoutShop = { business: Business; connectAccountId: string };

type Refusal = { ok: false; error: string; status: number };

const NOT_FOUND: Refusal = { ok: false, error: "This shop isn't available right now.", status: 404 };
const TRY_AGAIN: Refusal = { ok: false, error: "Couldn't start checkout. Please try again.", status: 500 };

const ALREADY_SENDING: Refusal = { ok: false, error: "Your order is already being sent. Please wait a moment and try again.", status: 409 };

/** A live shop that can take payments on its own connected Stripe account. */
export async function loadCheckoutShop(slug: string): Promise<({ ok: true } & CheckoutShop) | (Refusal & { business?: Business })> {
  if (!slug || isReservedSlug(slug)) return NOT_FOUND;
  const admin = createAdminClient();
  const { data: businessRow, error: businessError } = await admin
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .eq("status", "live")
    .maybeSingle();
  if (businessError) console.error("[shop] business lookup failed", businessError);
  if (businessError || !businessRow) return NOT_FOUND;
  const business = businessFromRow(businessRow);

  const { data: billing } = await admin
    .from("business_billing")
    .select("stripe_connect_account_id, stripe_connect_charges_enabled")
    .eq("business_id", business.id)
    .maybeSingle();
  const connectAccountId = billing?.stripe_connect_account_id as string | null;
  if (!connectAccountId || !billing?.stripe_connect_charges_enabled) {
    return { ok: false, error: "This shop isn't ready to accept payments yet.", status: 400, business };
  }
  return { ok: true, business, connectAccountId };
}

/** Prices a basket from this business's own active products. */
async function quoteFor(business: Business, items: CheckoutItem[]): Promise<Quote | null> {
  if (!items.length) return buildQuote([], [], business.currency);
  const { data, error } = await createAdminClient()
    .from("products")
    .select("id, name, price_cents, delivery_fee_cents, thumbnail_url, spin_frames")
    .eq("business_id", business.id)
    .eq("is_active", true)
    .in("id", items.map((item) => item.productId));
  if (error) {
    console.error("[shop] product lookup failed", error);
    return null;
  }
  const products = (data ?? []).map(productFromRow).map((product) => ({
    id: product.id,
    name: product.name,
    imageUrl: lookImage(product),
    priceCents: product.priceCents,
    deliveryFeeCents: product.deliveryFeeCents,
  }));
  return buildQuote(items, products, business.currency);
}

/** What the basket costs right now, for the checkout page to show. */
export async function getQuote(slug: string, items: CheckoutItem[]): Promise<{ ok: true; quote: Quote } | Refusal> {
  const shop = await loadCheckoutShop(slug);
  if (!shop.ok) return { ok: false, error: shop.error, status: shop.status };
  const quote = await quoteFor(shop.business, items);
  return quote ? { ok: true, quote } : { ok: false, error: "Couldn't load your basket. Please try again.", status: 500 };
}

export type CheckoutRequest = {
  slug: string;
  items: CheckoutItem[];
  details: CheckoutDetails;
  /** Made by the browser, the same for every attempt at this checkout. */
  checkoutKey: string;
  /** The total the client was shown and agreed to. */
  expectedTotalCents: number;
};

export type CheckoutOutcome = { ok: true; url: string } | (Refusal & { quote?: Quote });

/**
 * A client pays for their basket on a live site. Mirrors createBooking's
 * Connect direct-charge pattern (apps/web/src/lib/booking.ts) -- same
 * admin-client write path (visitors have no Supabase session), same
 * salonPaymentIntentData on the salon's own account, same metadata-routed webhook.
 *
 * Sending the same checkout twice is safe: an unchanged order goes back to
 * the payment page it already has, and a changed one closes the old payment
 * page before a new order is made, so only one can ever be paid.
 */
export async function createOrderCheckout(request: CheckoutRequest): Promise<CheckoutOutcome> {
  const { details, checkoutKey } = request;
  if (!request.items.length) return { ok: false, error: "Your basket is empty.", status: 400 };

  const shop = await loadCheckoutShop(request.slug);
  if (!shop.ok) return { ok: false, error: shop.error, status: shop.status };
  const { business } = shop;

  const quote = await quoteFor(business, request.items);
  if (!quote) return { ok: false, error: "Couldn't load your basket. Please try again.", status: 500 };

  try {
    const earlier = await settleEarlierOrder(shop, checkoutKey, quote, details);
    if (earlier.url) return { ok: true, url: earlier.url };
    if (earlier.saving) return ALREADY_SENDING;

    if (quote.unavailableIds.length) {
      return { ok: false, error: "Something in your basket is no longer available. Remove it to carry on.", status: 409, quote };
    }
    if (quote.totalCents <= 0) return { ok: false, error: "Your basket total must be more than zero.", status: 400 };
    if (quote.totalCents !== request.expectedTotalCents) {
      return { ok: false, error: "A price has changed since you opened this page. Please check the new total.", status: 409, quote };
    }

    const order = earlier.order ?? (await insertOrder(business, checkoutKey, quote, details));
    if (!order) return ALREADY_SENDING;
    return { ok: true, url: await openPaymentPage(shop, order, quote, details) };
  } catch (error) {
    console.error("[shop] checkout failed", error);
    return TRY_AGAIN;
  }
}

/** How long another request may take over an order before it counts as abandoned. */
const SAVING_MS = 30_000;

type OpenOrder = { id: string; sessionId: string | null };

/**
 * Looks at the last order made by this checkout, if there is one. Returns a
 * url when there is already somewhere to send the client, the order when it
 * can still be used as it is, saving when another request is busy with it,
 * or nothing when a new order is needed.
 */
async function settleEarlierOrder(
  shop: CheckoutShop,
  checkoutKey: string,
  quote: Quote,
  details: CheckoutDetails
): Promise<{ url?: string; order?: OpenOrder; saving?: boolean }> {
  const { business, connectAccountId } = shop;
  const admin = createAdminClient();
  const { data: row, error } = await admin
    .from("orders")
    .select("*, order_items(*)")
    .eq("business_id", business.id)
    .eq("checkout_key", checkoutKey)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!row) return {};

  const order = orderFromRow(row);
  const sameBasket =
    !quote.unavailableIds.length &&
    order.currency === quote.currency &&
    order.deliveryCents === quote.deliveryCents &&
    sameLines(((row.order_items ?? []) as Record<string, unknown>[]).map(orderItemFromRow), quote.lines);
  const confirmationUrl = siteLink(business, `/shop/confirmation/${order.id}`, getWebUrl());

  // Paid already: show the receipt, unless they have since filled a different basket.
  if (order.status === "paid" || order.status === "fulfilled") return sameBasket ? { url: confirmationUrl } : {};
  if (order.status !== "pending") return {};

  const { stripeCheckoutSessionId: sessionId } = order;
  // Another request is still saving this order (its items or payment page aren't there yet): let it finish.
  if (!sessionId && Date.now() - new Date(order.createdAt).getTime() < SAVING_MS) return { saving: true };
  const unchanged = sameBasket && sameDetails(order, details);
  const stripe = getStripe();
  let session = sessionId ? await stripe.checkout.sessions.retrieve(sessionId, undefined, onSalonAccount(connectAccountId)) : null;

  if (session?.status === "open") {
    if (unchanged && session.url) return { url: session.url };
    try {
      session = await stripe.checkout.sessions.expire(session.id, undefined, onSalonAccount(connectAccountId));
    } catch {
      // Paid in the moment between the two calls: read it again. If it is still open, stop here.
      session = await stripe.checkout.sessions.retrieve(session.id, undefined, onSalonAccount(connectAccountId));
      if (session.status === "open") throw new Error("Couldn't close the earlier payment page");
    }
  }
  if (session?.status === "complete") {
    // The payment went through and the webhook just hasn't landed yet.
    await confirmOrderPayment(session);
    return { url: `${confirmationUrl}?session_id=${session.id}` };
  }
  if (unchanged) return { order: { id: order.id, sessionId } };

  // Only cancel the order as it was read above: if another request has since given it a new payment page, that page can still be paid.
  const cancel = admin
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", order.id)
    .eq("business_id", business.id)
    .eq("status", "pending");
  const { data: cancelled, error: cancelError } = await (
    sessionId ? cancel.eq("stripe_checkout_session_id", sessionId) : cancel.is("stripe_checkout_session_id", null)
  ).select("id");
  if (cancelError) throw cancelError;
  return cancelled?.length ? {} : { saving: true };
}

function sameDetails(order: Order, details: CheckoutDetails): boolean {
  const { name, email, phone, ...address } = details;
  return (
    order.clientName === name &&
    order.clientEmail === email &&
    order.clientPhone === phone &&
    (Object.keys(address) as (keyof typeof address)[]).every((key) => order.deliveryAddress[key] === address[key])
  );
}

/** Saves the order and its items. Null if another request for the same checkout got there first. */
async function insertOrder(business: Business, checkoutKey: string, quote: Quote, details: CheckoutDetails): Promise<OpenOrder | null> {
  const admin = createAdminClient();
  const { data: order, error } = await admin
    .from("orders")
    .insert({
      business_id: business.id,
      status: "pending",
      subtotal_cents: quote.subtotalCents,
      delivery_cents: quote.deliveryCents,
      total_cents: quote.totalCents,
      currency: quote.currency,
      client_name: details.name,
      client_email: details.email,
      client_phone: details.phone,
      delivery_line1: details.line1,
      delivery_line2: details.line2,
      delivery_city: details.city,
      delivery_region: details.region,
      delivery_postcode: details.postcode,
      delivery_country: details.country,
      checkout_key: checkoutKey,
    })
    .select("id")
    .single();
  if (error?.code === "23505") return null; // orders_one_open_per_checkout_idx
  if (error || !order) throw error ?? new Error("order insert returned nothing");
  const orderId = order.id as string;

  const { error: itemsError } = await admin.from("order_items").insert(
    quote.lines.map((line) => ({
      order_id: orderId,
      business_id: business.id,
      product_id: line.productId,
      name_snapshot: line.name,
      price_cents_snapshot: line.priceCents,
      quantity: line.quantity,
    }))
  );
  if (itemsError) {
    await cancelUnpayable(business.id, orderId, null);
    throw itemsError;
  }
  return { id: orderId, sessionId: null };
}

/** Cancels an order that never got a payment page, unless another request has since given it one. */
async function cancelUnpayable(businessId: string, orderId: string, sessionId: string | null): Promise<void> {
  const update = createAdminClient()
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", orderId)
    .eq("business_id", businessId)
    .eq("status", "pending");
  const { error } = await (sessionId ? update.eq("stripe_checkout_session_id", sessionId) : update.is("stripe_checkout_session_id", null));
  if (error) console.error("[shop] cancelling an unpayable order failed", error);
}

/** Opens Stripe Checkout for a saved order, on the salon's own account, and returns its address. */
async function openPaymentPage(shop: CheckoutShop, order: OpenOrder, quote: Quote, details: CheckoutDetails): Promise<string> {
  const { business, connectAccountId } = shop;
  const stripe = getStripe();
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        customer_email: details.email,
        line_items: [
          ...quote.lines.map((line) => ({ name: line.name, cents: line.priceCents, quantity: line.quantity })),
          ...(quote.deliveryCents ? [{ name: "Delivery", cents: quote.deliveryCents, quantity: 1 }] : []),
        ].map((line) => ({
          price_data: {
            currency: quote.currency.toLowerCase(),
            product_data: { name: line.name },
            unit_amount: line.cents,
          },
          quantity: line.quantity,
        })),
        payment_intent_data: {
          ...salonPaymentIntentData(quote.totalCents),
          // So the salon sees where to send it beside the payment in their own Stripe dashboard.
          shipping: {
            name: details.name,
            ...(details.phone ? { phone: details.phone } : {}),
            address: {
              line1: details.line1,
              line2: details.line2,
              city: details.city,
              state: details.region,
              postal_code: details.postcode,
              country: details.country,
            },
          },
        },
        metadata: { orderId: order.id },
        success_url: siteLink(business, `/shop/confirmation/${order.id}?session_id={CHECKOUT_SESSION_ID}`, getWebUrl()),
        cancel_url: siteLink(business, "/shop/checkout?step=review&cancelled=1", getWebUrl()),
      },
      // Two requests for the same order get the same payment page back. The
      // earlier session id is in the key so an expired page can be replaced.
      { ...onSalonAccount(connectAccountId), idempotencyKey: `shop-order-${order.id}-${order.sessionId ?? "first"}` }
    );
    if (!session.url) throw new Error("Checkout session has no url");
  } catch (error) {
    await cancelUnpayable(business.id, order.id, order.sessionId);
    throw error;
  }

  // Only hand out a payment page the order knows about and is still waiting for.
  const { data: saved, error } = await createAdminClient()
    .from("orders")
    .update({ stripe_checkout_session_id: session.id, stripe_payment_intent_id: stripeObjectId(session.payment_intent) })
    .eq("id", order.id)
    .eq("business_id", business.id)
    .eq("status", "pending")
    .select("id");
  if (error || !saved?.length) {
    await stripe.checkout.sessions.expire(session.id, undefined, onSalonAccount(connectAccountId));
    throw error ?? new Error("The order changed while its payment page was opening");
  }
  return session.url;
}

/**
 * A client paid for their basket via Checkout on the salon's connected
 * account. Idempotent -- safe to call from both the webhook (source of
 * truth) and the confirmation page's own post-redirect check, same
 * reasoning as confirmBookingPayment. Throws if the database can't be
 * reached, so the webhook fails and Stripe sends the event again.
 */
export async function confirmOrderPayment(session: Stripe.Checkout.Session): Promise<void> {
  const orderId = session.metadata?.orderId;
  if (!orderId) return;
  // Bank debits and similar finish the page first and pay later (async_payment_succeeded).
  if (session.payment_status !== "paid") return;

  const admin = createAdminClient();
  const { data: order, error } = await admin
    .from("orders")
    .select("status, business_id, client_name, client_email, stripe_checkout_session_id")
    .eq("id", orderId)
    .maybeSingle();
  if (error) throw new Error(`Couldn't read order ${orderId}: ${error.message}`);
  // The metadata alone isn't proof: the session must be the one we opened for this order.
  if (!order || order.stripe_checkout_session_id !== session.id) {
    console.error("[shop] payment confirm: no order for this session", orderId, session.id);
    return;
  }
  if (order.status === "cancelled") console.error("[shop] payment received for a cancelled order", orderId);
  if (order.status !== "pending") return; // already confirmed, or cancelled -- don't resurrect it

  const { error: updateError } = await admin
    .from("orders")
    .update({
      status: "paid",
      // Keep who the client said they are; the card can be in another name.
      client_email: (order.client_email as string) || (session.customer_details?.email ?? ""),
      client_name: (order.client_name as string) || (session.customer_details?.name ?? ""),
      stripe_payment_intent_id: stripeObjectId(session.payment_intent),
    })
    .eq("id", orderId)
    .eq("business_id", order.business_id as string)
    .eq("status", "pending");
  if (updateError) throw new Error(`Couldn't mark order ${orderId} paid: ${updateError.message}`);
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
    admin.from("order_items").select("*").eq("order_id", orderId).eq("business_id", orderRow.business_id as string),
  ]);
  if (!businessRow) return null;

  return {
    order: orderFromRow(orderRow),
    items: (itemRows ?? []).map(orderItemFromRow),
    business: businessFromRow(businessRow),
  };
}
