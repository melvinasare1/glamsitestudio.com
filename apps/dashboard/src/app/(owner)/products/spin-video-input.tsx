"use client";

/* eslint-disable @next/next/no-img-element -- public storage URLs at unknown sizes */
import { useRef, useState } from "react";
import { Loader2Icon, RotateCwIcon, Trash2Icon, UploadIcon } from "lucide-react";
import { createClient } from "@glamsite/shared/supabase/client";
import { Button } from "@/components/ui/button";
import { encodeCanvas, uploadSiteImage } from "@/lib/media";
import { previewSources } from "@/lib/image-sources";

/** Frames taken from the video: 10° apart over one full turn. */
const FRAME_COUNT = 36;
/** Frame height in pixels; plenty for the site's spin viewer. */
const FRAME_HEIGHT = 900;
/** Upload this many frames at once. */
const UPLOAD_CONCURRENCY = 4;

/**
 * 360° view from a turntable video. The video never leaves the browser: it
 * is sampled into FRAME_COUNT evenly spaced frames, each uploaded as an
 * image, and the ordered URLs become the product's spin frames.
 */
export function SpinVideoInput({
  businessId,
  value,
  onChange,
  disabled,
}: {
  businessId: string;
  value: string[];
  onChange: (frames: string[]) => void;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [frame, setFrame] = useState(0);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      setStatus("Reading video…");
      const frames = await extractFrames(file, (done) => setStatus(`Taking frames ${done}/${FRAME_COUNT}…`));
      setStatus(`Uploading 0/${frames.length}…`);
      const urls = await uploadFrames(businessId, frames, (uploaded) => setStatus(`Uploading ${uploaded}/${frames.length}…`));
      setFrame(0);
      onChange(urls);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't make the 360° view.");
    } finally {
      setStatus(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const busy = status !== null;
  const shown = value.length ? value[Math.min(frame, value.length - 1)] : null;

  return (
    <div className="grid gap-2">
      {shown ? (
        <div className="grid gap-2">
          <div className="relative aspect-[3/4] w-40 overflow-hidden rounded-xl border border-black/10 bg-mist">
            <img {...previewSources(shown, 160)} alt="" className="h-full w-full object-contain" />
            <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-medium">360°</span>
          </div>
          <input
            type="range"
            min={0}
            max={value.length - 1}
            value={Math.min(frame, value.length - 1)}
            onChange={(event) => setFrame(Number(event.target.value))}
            aria-label="Turn the preview"
            className="w-40"
          />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" disabled={disabled || busy} onClick={() => inputRef.current?.click()}>
          {busy ? <Loader2Icon className="animate-spin" /> : value.length ? <RotateCwIcon /> : <UploadIcon />}
          {busy ? status : value.length ? "Replace video" : "Upload a turntable video"}
        </Button>
        {value.length && !busy ? (
          <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={() => onChange([])}>
            <Trash2Icon /> Remove
          </Button>
        ) : null}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/webm"
        className="hidden"
        onChange={(event) => onFile(event.target.files?.[0])}
      />
    </div>
  );
}

/**
 * Sample `FRAME_COUNT` evenly spaced frames from a video, as WebP blobs. Takes
 * an uploaded file or the public URL of a video in site media (which allows
 * cross-origin reads, so the canvas stays exportable).
 */
export async function extractFrames(source: File | string, onProgress: (done: number) => void): Promise<Blob[]> {
  const isFile = typeof source !== "string";
  const url = isFile ? URL.createObjectURL(source) : source;
  const video = document.createElement("video");
  if (!isFile) video.crossOrigin = "anonymous";
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () =>
        reject(new Error("This browser can't read that video. Export it as an MP4 (H.264) and try again."));
    });
    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0) throw new Error("That video has no length we can read.");

    const scale = Math.min(1, FRAME_HEIGHT / video.videoHeight);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Couldn't prepare the frames.");

    const frames: Blob[] = [];
    for (let index = 0; index < FRAME_COUNT; index += 1) {
      // One full turn across the clip: frame i sits i/N of the way through.
      await seek(video, Math.max(0.01, (duration * index) / FRAME_COUNT));
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await encodeCanvas(canvas);
      if (!blob) throw new Error("Couldn't save a frame.");
      frames.push(blob);
      onProgress(index + 1);
    }
    return frames;
  } finally {
    if (isFile) URL.revokeObjectURL(url);
  }
}

/** Uploads frames to the business's media folder, in order; returns their public URLs. */
export async function uploadFrames(businessId: string, frames: Blob[], onProgress: (uploaded: number) => void): Promise<string[]> {
  const supabase = createClient();
  const urls: string[] = new Array(frames.length);
  let uploaded = 0;
  for (let start = 0; start < frames.length; start += UPLOAD_CONCURRENCY) {
    await Promise.all(
      frames.slice(start, start + UPLOAD_CONCURRENCY).map(async (blob, offset) => {
        const index = start + offset;
        const extension = blob.type === "image/webp" ? "webp" : "jpg";
        const image = new File([blob], `spin-${String(index).padStart(2, "0")}.${extension}`, { type: blob.type });
        urls[index] = await uploadSiteImage(supabase, businessId, image, () => {});
        uploaded += 1;
        onProgress(uploaded);
      }),
    );
  }
  return urls;
}

function seek(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve) => {
    video.onseeked = () => resolve();
    video.currentTime = time;
  });
}
