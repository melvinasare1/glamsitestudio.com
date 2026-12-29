import { NextRequest, NextResponse } from "next/server";
import { cleanItems } from "@glamsite/shared/checkout";
import { requestIp, tooManyRequests, withinRateLimit } from "@glamsite/shared/rate-limit";
import { getQuote } from "@/lib/shop";

/** POST /api/shop/quote: what a basket costs right now, from the shop's own products. */
export async function POST(req: NextRequest) {
  if (!(await withinRateLimit(`shop:quote:${requestIp(req.headers)}`, 60, 60))) {
    return tooManyRequests("Too many requests. Please wait a moment and try again.");
  }
  const body = (await req.json().catch(() => null)) as { slug?: unknown; items?: unknown } | null;
  if (typeof body?.slug !== "string" || !Array.isArray(body.items)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const outcome = await getQuote(body.slug, cleanItems(body.items));
  if (!outcome.ok) return NextResponse.json({ error: outcome.error }, { status: outcome.status });
  return NextResponse.json({ quote: outcome.quote });
}
