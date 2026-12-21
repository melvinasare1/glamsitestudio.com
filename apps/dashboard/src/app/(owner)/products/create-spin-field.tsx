"use client";

/* eslint-disable @next/next/no-img-element -- public storage URLs of fresh cut-outs */
import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { previewSources } from "@/lib/image-sources";
import { useRouter } from "next/navigation";
import { Loader2Icon, RotateCwIcon } from "lucide-react";
import { toast } from "sonner";
import { SPIN_PRICE_CENTS } from "@glamsite/shared/credits";
import { formatMoney } from "@glamsite/shared/format";
import { Button } from "@/components/ui/button";
import type { OpenSpin } from "@glamsite/shared/looks";
import { approveSpin, checkSpin, createSpin, finishSpin, rejectSpin } from "./actions";
import { extractFrames, uploadFrames } from "./spin-video-input";

/** How often to ask whether the orbit video is finished. */
const POLL_MS = 6000;

type Phase =
  | { kind: "idle" }
  | { kind: "filming"; jobId: string }
  | { kind: "cutting"; jobId: string; status: string }
  | { kind: "ready"; jobId: string; frames: string[] };

function phaseFrom(open: OpenSpin | undefined): Phase {
  if (!open) return { kind: "idle" };
  if (open.state === "ready") return { kind: "ready", jobId: open.jobId, frames: open.frames };
  if (open.state === "working" || open.state === "video") return { kind: "filming", jobId: open.jobId };
  return { kind: "idle" };
}

/**
 * "Make 360° spin": an AI video of the camera circling the model in the
 * product's look, cut into 36 frames with the background removed. Takes a
 * few minutes; the owner can leave and come back. They approve it before it
 * replaces the product's 360° view.
 */
export function CreateSpinField({
  businessId,
  productId,
  hasSavedPhoto,
  open,
  onApproved,
}: {
  businessId: string;
  productId: string;
  hasSavedPhoto: boolean;
  open?: OpenSpin;
  onApproved: (frames: string[]) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [phase, setPhase] = useState<Phase>(() => phaseFrom(open));
  const [frame, setFrame] = useState(0);
  const cutting = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const filmingJobId = phase.kind === "filming" ? phase.jobId : null;
  const price = formatMoney(SPIN_PRICE_CENTS, "USD");

  // While filming, ask the server every few seconds; once the video is in,
  // cut it into frames here and hand them back for background removal.
  useEffect(() => {
    if (!filmingJobId) return;
    const jobId = filmingJobId;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;

    async function cut(videoUrl: string) {
      if (cutting.current) return;
      cutting.current = true;
      try {
        setPhase({ kind: "cutting", jobId, status: "Taking frames…" });
        const blobs = await extractFrames(videoUrl, (done) =>
          mounted.current && setPhase({ kind: "cutting", jobId, status: `Taking frames ${done}/36…` }),
        );
        const urls = await uploadFrames(businessId, blobs, (done) =>
          mounted.current && setPhase({ kind: "cutting", jobId, status: `Uploading frames ${done}/${blobs.length}…` }),
        );
        if (mounted.current) setPhase({ kind: "cutting", jobId, status: "Removing backgrounds… about a minute" });
        const result = await finishSpin(jobId, urls);
        if (!mounted.current) return;
        if (result.state === "ready") {
          setFrame(0);
          setPhase({ kind: "ready", jobId, frames: result.frames });
        } else if (result.state === "failed") {
          toast.error(result.error);
          setPhase({ kind: "idle" });
          router.refresh();
        }
      } catch (error) {
        if (mounted.current) {
          toast.error(error instanceof Error ? error.message : "Couldn't take the frames. Please try again.");
          setPhase({ kind: "filming", jobId });
        }
      } finally {
        cutting.current = false;
      }
    }

    async function poll() {
      const result = await checkSpin(jobId).catch(() => ({ state: "working" as const }));
      if (!alive) return;
      if (result.state === "working") timer = setTimeout(poll, POLL_MS);
      else if (result.state === "video") void cut(result.videoUrl);
      else if (result.state === "ready") setPhase({ kind: "ready", jobId, frames: result.frames });
      else {
        toast.error(result.error);
        setPhase({ kind: "idle" });
        router.refresh();
      }
    }
    void poll();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [filmingJobId, businessId, router]);

  function create() {
    startTransition(async () => {
      const result = await createSpin(productId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setPhase({ kind: "filming", jobId: result.jobId });
      router.refresh();
    });
  }

  function approve() {
    if (phase.kind !== "ready") return;
    const { jobId, frames } = phase;
    startTransition(async () => {
      const result = await approveSpin(jobId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      onApproved(frames);
      setPhase({ kind: "idle" });
      toast.success("360° spin added to your product");
      router.refresh();
    });
  }

  function discard() {
    if (phase.kind !== "ready") return;
    const { jobId } = phase;
    startTransition(async () => {
      await rejectSpin(jobId);
      setPhase({ kind: "idle" });
    });
  }

  if (phase.kind === "ready") {
    const shown = phase.frames[Math.min(frame, phase.frames.length - 1)];
    return (
      <div className="grid gap-3">
        <div className="relative aspect-[3/4] w-48 overflow-hidden rounded-lg bg-muted">
          <img {...previewSources(shown, 192)} alt="360° spin preview" className="h-full w-full object-contain object-bottom" />
          <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-medium">360°</span>
        </div>
        <input
          type="range"
          min={0}
          max={phase.frames.length - 1}
          value={Math.min(frame, phase.frames.length - 1)}
          onChange={(event) => setFrame(Number(event.target.value))}
          aria-label="Turn the preview"
          className="w-48"
        />
        <p className="text-sm text-muted-foreground">Drag to turn it. Happy with it? It becomes the 360° view on your site.</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={approve} loading={pending}>
            Use this spin
          </Button>
          <Button type="button" variant="outline" onClick={discard} disabled={pending}>
            Discard
          </Button>
        </div>
      </div>
    );
  }

  if (phase.kind === "filming" || phase.kind === "cutting") {
    return (
      <div className="grid gap-1">
        <p className="flex items-center gap-2 text-sm">
          <Loader2Icon className="size-4 animate-spin" />
          {phase.kind === "filming" ? "Filming the 360° turn… usually 1–3 minutes" : phase.status}
        </p>
        <p className="text-xs text-muted-foreground">
          {phase.kind === "filming"
            ? "You can leave this page; it carries on when you come back."
            : "Keep this page open until it's done."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      <Button type="button" variant="outline" className="justify-self-start" onClick={create} loading={pending} disabled={!hasSavedPhoto}>
        <RotateCwIcon /> {`Make 360° spin (${price})`}
      </Button>
      <p className="text-xs text-muted-foreground">
        {hasSavedPhoto ? "Turns the saved look into a spin people can drag round. " : "Create or upload a look and save first. "}
        Paid from your{" "}
        <Link href="/billing" className="underline underline-offset-4">
          AI look credits
        </Link>
        ; if it fails, the credit comes back.
      </p>
    </div>
  );
}
