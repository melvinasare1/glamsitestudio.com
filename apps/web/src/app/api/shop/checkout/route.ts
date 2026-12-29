import { NextRequest, NextResponse } from "next/server";
import { checkDetails, cleanItems, isUuid } from "@glamsite/shared/checkout";
import { requestIp, tooManyRequests, withinRateLimit } from "@glamsite/shared/rate-limit";
import { createOrderCheckout } from "@/lib/shop";

/** POST /api/shop/checkout: a client confirms their order on a live site and goes to pay. */
export async function POST(req: NextRequest) {
  const ip = requestIp(req.headers);
  if (!(await withinRateLimit(`shop:checkout:${ip}`, 60, 8))) {
    return tooManyRequests("Too many checkout attempts. Please wait a moment and try again.");
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (typeof body?.slug !== "string" || !Array.isArray(body.items) || !isUuid(body.checkoutKey) || typeof body.expectedTotalCents !== "number") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const { details, errors } = checkDetails(body.details);
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Please check your details.", errors }, { status: 400 });
  }

  const outcome = await createOrderCheckout({
    slug: body.slug,
    items: cleanItems(body.items),
    details,
    checkoutKey: body.checkoutKey,
    expectedTotalCents: body.expectedTotalCents,
  });
  if (!outcome.ok) return NextResponse.json({ error: outcome.error, quote: outcome.quote }, { status: outcome.status });
  return NextResponse.json({ url: outcome.url });
}
