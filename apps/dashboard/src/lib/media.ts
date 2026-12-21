import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAnonKey, getSupabaseUrl } from "@glamsite/shared/supabase/env";

export const SITE_MEDIA_BUCKET = "site-media";
/** Largest file we store, after compression (the bucket's own limit). */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
/** Largest photo an owner can pick; it is shrunk well under MAX_IMAGE_BYTES before upload. */
export const MAX_PICKED_BYTES = 40 * 1024 * 1024;

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

// Objects are never overwritten (each upload gets a fresh random name), so
// the CDN can cache them for as long as it likes instead of the old 1 hour.
// Storage's `cacheControl` field is a bare seconds-count, not a header string:
// for non-Blob/FormData uploads the client itself wraps this same value as
// `max-age=${cacheControl}`, so the server expects just the number here too.
const CACHE_CONTROL = "31536000";

// Longest edge a stored photo ever needs. Site templates render these at
// well under half this width even on a 4K display once Next/Image's own
// responsive <srcset> kicks in on top — this just caps what we ever have to
// store and serve as the "original".
const MAX_DIMENSION = 2000;
const COMPRESSED_QUALITY = 0.82;

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * The canvas as the smallest file this browser can write: WebP, or where it
 * can't (Safari hands back a PNG when asked for WebP, which is often bigger
 * than the camera's JPEG), a JPEG. `keepAlpha` falls back to PNG instead,
 * so a transparent logo doesn't get a black background.
 */
export async function encodeCanvas(
  canvas: HTMLCanvasElement,
  { quality = COMPRESSED_QUALITY, keepAlpha = false }: { quality?: number; keepAlpha?: boolean } = {}
): Promise<Blob | null> {
  const webp = await canvasBlob(canvas, "image/webp", quality);
  if (webp?.type === "image/webp") return webp;
  return keepAlpha ? canvasBlob(canvas, "image/png") : canvasBlob(canvas, "image/jpeg", quality);
}

/**
 * Re-encodes an image client-side before it ever reaches Storage: downscales
 * anything larger than MAX_DIMENSION and re-encodes as WebP (JPEG where the
 * browser can't write WebP), which is consistently smaller than
 * camera-straight-out-of-phone JPEGs/PNGs. Bandwidth and storage cost scale
 * with how many bytes we keep per photo, multiplied across every business and
 * every visitor who loads it, so shrinking at upload time (once) is far
 * cheaper than shrinking at serve time (every request). Falls back to the
 * original file on any failure, since an owner being able to upload at all
 * matters more than this optimisation.
 */
async function compressImage(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    // JPEGs have no transparency to lose; anything else might be a logo.
    const blob = await encodeCanvas(canvas, { keepAlpha: file.type !== "image/jpeg" });
    if (!blob) return file;
    // At full size, keep the original if re-encoding didn't make it smaller.
    // A downscaled copy always wins: phones and laptops never need more.
    if (scale === 1 && blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
    const extension = EXTENSION_BY_MIME[blob.type] ?? "webp";
    return new File([blob], `${baseName}.${extension}`, { type: blob.type });
  } catch {
    return file;
  }
}

export function validateImage(file: File): string | null {
  if (!IMAGE_MIME_TYPES.has(file.type)) {
    return "Use a JPEG, PNG, WebP or AVIF image.";
  }
  if (file.size > MAX_PICKED_BYTES) {
    return "Images must be 40 MB or smaller.";
  }
  return null;
}

function extensionFor(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (/^[a-z0-9]{1,5}$/.test(fromName)) return fromName === "jpeg" ? "jpg" : fromName;
  return EXTENSION_BY_MIME[file.type] ?? "jpg";
}

function encodeObjectPath(path: string): string {
  return path
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/");
}

function messageFromUploadResponse(status: number, payload: unknown): string {
  if (payload && typeof payload === "object") {
    const record = payload as { message?: unknown; error?: unknown };
    if (typeof record.message === "string" && record.message.trim()) return record.message;
    if (typeof record.error === "string" && record.error.trim()) return record.error;
  }
  if (status === 413) return "That image is too large to upload.";
  if (status === 401 || status === 403) {
    return "You don't have permission to upload to this site.";
  }
  return `Upload failed (${status}).`;
}

async function uploadViaClient(
  supabase: SupabaseClient,
  objectPath: string,
  file: File
) {
  const { error } = await supabase.storage.from(SITE_MEDIA_BUCKET).upload(objectPath, file, {
    cacheControl: CACHE_CONTROL,
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw error;
}

/**
 * Uploads one image to site-media/{businessId}/… and returns its public URL.
 * Reports 0–100 upload progress via onProgress.
 */
export async function uploadSiteImage(
  supabase: SupabaseClient,
  businessId: string,
  file: File,
  onProgress: (percent: number) => void
): Promise<string> {
  const validationError = validateImage(file);
  if (validationError) throw new Error(validationError);

  const uploadFile = await compressImage(file);
  if (uploadFile.size > MAX_IMAGE_BYTES) {
    throw new Error("That image is too large to upload. Try a smaller photo (under 10 MB).");
  }
  const objectPath = `${businessId}/${crypto.randomUUID()}.${extensionFor(uploadFile)}`;

  const {
    data: { session },
  } = await supabase.auth.getSession();
  const supabaseUrl = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (session?.access_token && supabaseUrl && anonKey) {
    try {
      await uploadViaXhr({
        objectPath,
        file: uploadFile,
        accessToken: session.access_token,
        supabaseUrl,
        anonKey,
        onProgress,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (message !== "NETWORK") throw err;
      onProgress(10);
      await uploadViaClient(supabase, objectPath, uploadFile);
      onProgress(100);
    }
  } else {
    onProgress(10);
    await uploadViaClient(supabase, objectPath, uploadFile);
    onProgress(100);
  }

  const { data } = supabase.storage.from(SITE_MEDIA_BUCKET).getPublicUrl(objectPath);
  if (!data.publicUrl) {
    throw new Error("Upload succeeded but the public URL could not be created.");
  }
  return data.publicUrl;
}

function uploadViaXhr(input: {
  objectPath: string;
  file: File;
  accessToken: string;
  supabaseUrl: string;
  anonKey: string;
  onProgress: (percent: number) => void;
}): Promise<void> {
  const endpoint = `${input.supabaseUrl}/storage/v1/object/${SITE_MEDIA_BUCKET}/${encodeObjectPath(
    input.objectPath
  )}`;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);
    xhr.responseType = "json";
    xhr.setRequestHeader("Authorization", `Bearer ${input.accessToken}`);
    xhr.setRequestHeader("apikey", input.anonKey);
    xhr.setRequestHeader("x-upsert", "false");

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      input.onProgress(Math.max(0, Math.min(99, Math.round((event.loaded / event.total) * 100))));
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        input.onProgress(100);
        resolve();
        return;
      }
      reject(new Error(messageFromUploadResponse(xhr.status, xhr.response)));
    };
    xhr.onerror = () => reject(new Error("NETWORK"));
    xhr.onabort = () => reject(new Error("Upload was cancelled."));

    const body = new FormData();
    body.append("cacheControl", CACHE_CONTROL);
    body.append("", input.file);
    input.onProgress(0);
    xhr.send(body);
  });
}
