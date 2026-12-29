import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sitePath } from "@glamsite/shared/domain";
import { formatMoney } from "@glamsite/shared/format";
import { getStripe, onSalonAccount, salonConnectAccountId } from "@glamsite/shared/stripe";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { BookingFrame } from "@/components/booking/BookingFrame";
import { ClearCartOnLoad } from "@/components/shop/ClearCartOnLoad";
import { confirmOrderPayment, getOrderById } from "@/lib/shop";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

type Props = { params: { slug: string; orderId: string }; searchParams: { session_id?: string } };

/**
 * Checkout's success_url. The webhook is the source of truth, but it can
 * land after this page's first render, so when we're holding a session_id
 * we confirm the payment straight from Stripe ourselves first --
 * confirmOrderPayment is idempotent, same reasoning as the appointment
 * page's own post-redirect check.
 */
export default async function OrderConfirmationPage({ params, searchParams }: Props) {
  let loaded = await getOrderById(params.orderId, params.slug);
  if (!loaded) notFound();

  if (searchParams.session_id && loaded.order.status === "pending") {
    try {
      // The session lives on the salon's own account (a direct charge).
      const connectAccountId = await salonConnectAccountId(createAdminClient(), loaded.business.id);
      if (!connectAccountId) throw new Error("salon has no connected Stripe account");
      const session = await getStripe().checkout.sessions.retrieve(
        searchParams.session_id,
        undefined,
        onSalonAccount(connectAccountId)
      );
      if (session.metadata?.orderId === loaded.order.id && session.payment_status === "paid") {
        await confirmOrderPayment(session);
        const refreshed = await getOrderById(params.orderId, params.slug);
        if (refreshed) loaded = refreshed;
      }
    } catch (error) {
      console.error("[shop] confirm payment from session failed", error);
    }
  }

  const { order, items, business } = loaded;
  const pending = order.status === "pending";
  // Replaced by a later attempt, or cancelled by the salon: never thank someone for it.
  const cancelled = order.status === "cancelled";

  return (
    <BookingFrame business={business} homeHref={sitePath(business.slug, "/")}>
      {cancelled ? null : <ClearCartOnLoad slug={business.slug} />}
      <section className="mx-auto max-w-xl py-4 md:py-10">
        <h1 className="font-[family-name:var(--font-heading)] text-4xl leading-tight md:text-5xl">
          {cancelled ? "This order was cancelled" : pending ? "Confirming your order…" : "Thank you for your order"}
        </h1>
        {pending ? (
          <p className="mt-4 text-[#6e6468]">This usually only takes a moment. Refresh the page if it doesn&apos;t update.</p>
        ) : null}

        <ul className="mt-8 divide-y divide-[#ece6e3] border-y border-[#ece6e3] text-[15px]">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="break-words font-medium">{item.nameSnapshot}</p>
                <p className="text-[#6e6468]">Qty {item.quantity}</p>
              </div>
              <p className="shrink-0 font-medium">{formatMoney(item.priceCentsSnapshot * item.quantity, order.currency)}</p>
            </li>
          ))}
        </ul>
        {/* Orders from before the checkout page have no address, and were never quoted delivery. */}
        {order.deliveryAddress.line1 ? (
          <div className="mt-4 flex items-center justify-between text-[15px]">
            <span>Delivery</span>
            <span>{order.deliveryCents ? formatMoney(order.deliveryCents, order.currency) : "Free"}</span>
          </div>
        ) : null}
        <div className="mt-4 flex items-center justify-between text-[15px] font-medium">
          <span>Total</span>
          <span>{formatMoney(order.totalCents, order.currency)}</span>
        </div>
      </section>
    </BookingFrame>
  );
}
