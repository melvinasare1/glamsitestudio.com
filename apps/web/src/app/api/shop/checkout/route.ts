import { NextRequest, NextResponse } from "next/server";
import { requestIp, tooManyRequests, withinRateLimit } from "@glamsite/shared/rate-limit";
import { createOrderCheckout, type CheckoutItem } from "@/lib/shop";

/** POST /api/shop/checkout: a client checks out their basket on a live site. */
export async function POST(req: NextRequest) {
  const ip = requestIp(req.headers);
  if (!(await withinRateLimit(`shop:checkout:${ip}`, 60, 8))) {
    return tooManyRequests("Too many checkout attempts. Please wait a moment and try again.");
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const body = raw as { slug?: unknown; items?: unknown };
  if (typeof body.slug !== "string" || !body.slug) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!Array.isArray(body.items)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const items: CheckoutItem[] = body.items
    .filter(
      (item): item is { productId: string; quantity: number } =>
        Boolean(item) && typeof item === "object" && typeof (item as { productId?: unknown }).productId === "string"
    )
    .map((item) => ({ productId: item.productId, quantity: Number(item.quantity) || 1 }));

  const outcome = await createOrderCheckout(body.slug, items);
  if (!outcome.ok) return NextResponse.json({ error: outcome.error }, { status: outcome.status });
  return NextResponse.json({ url: outcome.url });
}
