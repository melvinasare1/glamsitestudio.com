"use client";

/* eslint-disable @next/next/no-img-element -- public storage URL of a fresh cut-out */
import { useState, useTransition } from "react";
import Link from "next/link";
import { previewSources } from "@/lib/image-sources";
import { useRouter } from "next/navigation";
import { SparklesIcon } from "lucide-react";
import { toast } from "sonner";
import { LOOK_PRICE_CENTS } from "@glamsite/shared/credits";
import { formatMoney } from "@glamsite/shared/format";
import { Button } from "@/components/ui/button";
import { approveLook, createLook, rejectLook } from "./actions";

/**
 * "Create look": makes a picture of a model wearing the wig from the saved
 * product photo. The owner sees it first and chooses to use it or not.
 */
export function CreateLookField({
  productId,
  hasSavedPhoto,
  onApproved,
}: {
  productId: string;
  hasSavedPhoto: boolean;
  onApproved: (lookUrl: string) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [look, setLook] = useState<{ jobId: string; lookUrl: string } | null>(null);
  const price = formatMoney(LOOK_PRICE_CENTS, "USD");

  function create() {
    startTransition(async () => {
      const result = await createLook(productId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setLook({ jobId: result.jobId, lookUrl: result.lookUrl });
      router.refresh();
    });
  }

  function approve() {
    if (!look) return;
    startTransition(async () => {
      const result = await approveLook(look.jobId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      onApproved(look.lookUrl);
      setLook(null);
      toast.success("Look added to your product");
      router.refresh();
    });
  }

  function discard() {
    if (!look) return;
    startTransition(async () => {
      await rejectLook(look.jobId);
      setLook(null);
    });
  }

  if (look) {
    return (
      <div className="grid gap-3">
        <img {...previewSources(look.lookUrl, 320)} alt="AI look of a model wearing this wig" className="max-h-80 w-auto justify-self-start rounded-lg bg-muted" />
        <p className="text-sm text-muted-foreground">Happy with it? It replaces the product photo on your site.</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={approve} loading={pending}>
            Use this look
          </Button>
          <Button type="button" variant="outline" onClick={discard} disabled={pending}>
            Discard
          </Button>
          <Button type="button" variant="ghost" onClick={create} disabled={pending}>
            Try again ({price})
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      <Button type="button" variant="outline" className="justify-self-start" onClick={create} loading={pending} disabled={!hasSavedPhoto}>
        <SparklesIcon /> {pending ? "Making your look… about 30 seconds" : `Create look (${price})`}
      </Button>
      <p className="text-xs text-muted-foreground">
        {hasSavedPhoto ? "Uses the saved photo. " : "Upload a wig photo and save first. "}
        Paid from your{" "}
        <Link href="/billing" className="underline underline-offset-4">
          AI look credits
        </Link>
        ; if it fails, the credit comes back.
      </p>
    </div>
  );
}
