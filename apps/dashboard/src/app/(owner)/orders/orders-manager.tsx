"use client";

import { useState } from "react";
import { addressLines, countryName } from "@glamsite/shared/checkout";
import { formatMoney } from "@glamsite/shared/format";
import type { Order, OrderItem, OrderStatus } from "@glamsite/shared/types";
import { EmptyState, Panel } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAction } from "@/lib/use-action";
import { refundOrder, setOrderStatus } from "./actions";

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  paid: "Paid",
  fulfilled: "Fulfilled",
  refunded: "Refunded",
  cancelled: "Cancelled",
};

const STATUS_VARIANT: Record<OrderStatus, "outline" | "default"> = {
  pending: "outline",
  paid: "default",
  fulfilled: "default",
  refunded: "outline",
  cancelled: "outline",
};

export function OrdersManager({
  orders,
  itemsByOrder,
  currency,
}: {
  orders: Order[];
  itemsByOrder: Record<string, OrderItem[]>;
  currency: string;
}) {
  const { pending, run } = useAction();
  const [selected, setSelected] = useState<Order | null>(null);
  const selectedItems = selected ? itemsByOrder[selected.id] ?? [] : [];

  return (
    <>
      <Panel title="Orders">
        {orders.length === 0 ? (
          <EmptyState title="No orders yet">Orders placed through your shop will show up here.</EmptyState>
        ) : (
          <ul className="divide-y divide-black/5 rounded-xl border border-black/5">
            {orders.map((order) => {
              const items = itemsByOrder[order.id] ?? [];
              return (
                <li key={order.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(order)}
                    className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left hover:bg-mist/60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{order.clientName || order.clientEmail || "Order"}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {items.length} item{items.length === 1 ? "" : "s"} · {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={STATUS_VARIANT[order.status]}>{STATUS_LABEL[order.status]}</Badge>
                    <p className="w-20 shrink-0 text-right font-medium">{formatMoney(order.totalCents, order.currency)}</p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {selected ? (
            <div className="flex h-full flex-col">
              <SheetHeader>
                <SheetTitle>{selected.clientName || selected.clientEmail || "Order"}</SheetTitle>
                <SheetDescription>
                  {new Date(selected.createdAt).toLocaleString()} · <Badge variant={STATUS_VARIANT[selected.status]}>{STATUS_LABEL[selected.status]}</Badge>
                </SheetDescription>
              </SheetHeader>
              <div className="grid gap-5 px-4">
                {selected.clientEmail || selected.clientPhone ? (
                  <div className="text-sm text-muted-foreground">
                    {selected.clientEmail ? <p className="break-words">{selected.clientEmail}</p> : null}
                    {selected.clientPhone ? <p>{selected.clientPhone}</p> : null}
                  </div>
                ) : null}
                {selected.deliveryAddress.line1 ? (
                  <div className="text-sm">
                    <p className="font-medium">Deliver to</p>
                    <address className="mt-1 break-words not-italic text-muted-foreground">
                      {addressLines(selected.deliveryAddress, countryName(selected.deliveryAddress.country)).map((line, index) => (
                        <span key={index} className="block">{line}</span>
                      ))}
                    </address>
                  </div>
                ) : null}
                <ul className="divide-y divide-black/5 rounded-xl border border-black/5">
                  {selectedItems.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{item.nameSnapshot}</p>
                        <p className="text-muted-foreground">Qty {item.quantity}</p>
                      </div>
                      <p className="shrink-0 font-medium">{formatMoney(item.priceCentsSnapshot * item.quantity, currency)}</p>
                    </li>
                  ))}
                </ul>
                {selected.deliveryCents ? (
                  <div className="flex items-center justify-between text-sm">
                    <span>Delivery</span>
                    <span>{formatMoney(selected.deliveryCents, selected.currency)}</span>
                  </div>
                ) : null}
                <div className="flex items-center justify-between text-sm font-medium">
                  <span>Total</span>
                  <span>{formatMoney(selected.totalCents, selected.currency)}</span>
                </div>
              </div>
              <SheetFooter className="flex-row gap-2">
                {selected.status === "paid" ? (
                  <Button
                    size="lg"
                    loading={pending}
                    onClick={() => run(() => setOrderStatus(selected.id, "fulfilled"), "Order marked fulfilled", () => setSelected(null))}
                  >
                    Mark fulfilled
                  </Button>
                ) : null}
                {selected.status === "pending" ? (
                  <Button
                    variant="outline"
                    size="lg"
                    loading={pending}
                    onClick={() => {
                      if (!window.confirm("Cancel this order? It was never paid, so there's nothing to refund.")) return;
                      run(() => setOrderStatus(selected.id, "cancelled"), "Order cancelled", () => setSelected(null));
                    }}
                  >
                    Cancel order
                  </Button>
                ) : null}
                {selected.status === "paid" || selected.status === "fulfilled" ? (
                  <Button
                    variant="outline"
                    size="lg"
                    loading={pending}
                    onClick={() => {
                      if (!window.confirm(`Refund ${formatMoney(selected.totalCents, selected.currency)} to the client?`)) return;
                      run(() => refundOrder(selected.id), "Order refunded", () => setSelected(null));
                    }}
                  >
                    Refund
                  </Button>
                ) : null}
              </SheetFooter>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
