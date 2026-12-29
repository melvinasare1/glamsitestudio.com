/**
 * Throwaway sample, previews only: turns 4 views of the demo Honey pixie into
 * a real 3D model with fal's Hunyuan 3D v3, and shows it in a viewer you can
 * drag in any direction. Lets the owner judge the quality before we build a
 * "Make 3D" feature. Never merged; production returns 404.
 *
 * GET  /api/labs/3d                 page with a "Make the sample" button
 * POST /api/labs/3d                 submits the job, redirects to ?request=<id>
 * GET  /api/labs/3d?request=<id>    waits for the job, then shows the model
 *
 * Previews sit behind Vercel's login, so only the team can reach this.
 */
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const APP = "fal-ai/hunyuan3d-v3";
const ENDPOINT = `https://queue.fal.run/${APP}/image-to-3d`;
const VIEWS = "https://glamsitestudio.com/templates/hair-studio/pixie";
const REQUEST_ID = /^[0-9a-f-]{20,64}$/i;

function blocked(): boolean {
  return process.env.VERCEL_ENV === "production" || !process.env.FAL_KEY;
}

function falHeaders(): HeadersInit {
  return { Authorization: `Key ${process.env.FAL_KEY}`, "Content-Type": "application/json" };
}

function page(body: string, refresh = false): NextResponse {
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${refresh ? '<meta http-equiv="refresh" content="10">' : ""}
<title>3D wig sample</title>
<script type="module" src="https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js"></script>
<style>
  body { margin: 0; font-family: system-ui, sans-serif; background: #f3efe9; color: #1d1a17; }
  main { max-width: 900px; margin: 0 auto; padding: 32px 20px; }
  model-viewer { width: 100%; height: 70vh; background: #ebe5dc; border-radius: 16px; }
  button { font: inherit; padding: 12px 22px; border-radius: 999px; border: 0; background: #1d1a17; color: #fff; cursor: pointer; }
  img.views { width: 100%; border-radius: 12px; }
  p.small { color: #6b625a; font-size: 14px; }
</style></head><body><main>${body}</main></body></html>`;
  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

export async function GET(request: NextRequest) {
  if (blocked()) return new NextResponse("Not found", { status: 404 });
  const requestId = request.nextUrl.searchParams.get("request");

  if (!requestId) {
    return page(`
      <h1>3D wig sample</h1>
      <p>Sends these 4 views of the demo Honey pixie to fal (Hunyuan 3D v3, textured, 50,000 faces)
      and shows the 3D model it makes. One run costs about $0.83 on the fal account. It takes a few minutes.</p>
      <p>
        <img class="views" src="${VIEWS}/spin-0.webp" style="width:24%"> <img class="views" src="${VIEWS}/spin-2.webp" style="width:24%">
        <img class="views" src="${VIEWS}/spin-4.webp" style="width:24%"> <img class="views" src="${VIEWS}/spin-6.webp" style="width:24%">
      </p>
      <form method="post"><button type="submit">Make the sample</button></form>`);
  }

  if (!REQUEST_ID.test(requestId)) return new NextResponse("Bad request id", { status: 400 });

  const statusResponse = await fetch(`https://queue.fal.run/${APP}/requests/${requestId}/status`, { headers: falHeaders(), cache: "no-store" });
  if (!statusResponse.ok) return page(`<h1>Couldn't check the job</h1><p>fal answered ${statusResponse.status}.</p>`);
  const status = (await statusResponse.json()) as { status?: string };
  if (status.status !== "COMPLETED") {
    return page(`<h1>Making the 3D model…</h1><p>fal says: ${escapeAttr(status.status ?? "unknown")}. This page refreshes every 10 seconds.</p>`, true);
  }

  const resultResponse = await fetch(`https://queue.fal.run/${APP}/requests/${requestId}`, { headers: falHeaders(), cache: "no-store" });
  const result = (await resultResponse.json().catch(() => ({}))) as { model_glb?: { url?: string; file_size?: number }; detail?: unknown };
  const glb = result.model_glb?.url;
  if (!resultResponse.ok || !glb) {
    return page(`<h1>The job didn't return a model</h1><pre>${escapeAttr(JSON.stringify(result.detail ?? result).slice(0, 2000))}</pre>`);
  }
  const size = result.model_glb?.file_size ? ` (${(result.model_glb.file_size / 1024 / 1024).toFixed(1)} MB)` : "";
  return page(`
    <h1>3D Honey pixie</h1>
    <p>Drag to turn it any way, scroll or pinch to zoom.</p>
    <model-viewer src="${escapeAttr(glb)}" camera-controls touch-action="none" auto-rotate auto-rotate-delay="2000"
      shadow-intensity="0.6" exposure="1" min-camera-orbit="auto 0deg auto" max-camera-orbit="auto 180deg auto"
      environment-image="neutral" alt="3D model of the Honey pixie wig on a head"></model-viewer>
    <p class="small">Made by Hunyuan 3D v3 on fal from 4 photos (front, both sides, back). <a href="${escapeAttr(glb)}">Download the model</a>${size}.</p>`);
}

export async function POST(request: NextRequest) {
  if (blocked()) return new NextResponse("Not found", { status: 404 });
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: falHeaders(),
    body: JSON.stringify({
      input_image_url: `${VIEWS}/spin-0.webp`,
      right_image_url: `${VIEWS}/spin-2.webp`,
      back_image_url: `${VIEWS}/spin-4.webp`,
      left_image_url: `${VIEWS}/spin-6.webp`,
      generate_type: "Normal",
      enable_pbr: true,
      face_count: 50000,
    }),
  });
  const body = (await response.json().catch(() => ({}))) as { request_id?: string; detail?: unknown };
  if (!response.ok || !body.request_id) {
    return page(`<h1>fal refused the job</h1><p>Status ${response.status}.</p><pre>${escapeAttr(JSON.stringify(body.detail ?? body).slice(0, 2000))}</pre>`);
  }
  const next = request.nextUrl.clone();
  next.search = `?request=${encodeURIComponent(body.request_id)}`;
  return NextResponse.redirect(next, 303);
}
