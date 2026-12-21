"use client";

import { useState } from "react";
import { StarIcon } from "lucide-react";
import { REVIEW_QUOTE_MAX } from "@glamsite/shared/reviews";
import { Field } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/lib/use-action";
import { submitPlatformReview } from "./actions";

/**
 * Asks the owner to review Glam Site Studios, shown on the Overview once
 * their site has been live for 14 days. Pending until staff approve it.
 */
export function ReviewPanel() {
  const { pending, run } = useAction();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [quote, setQuote] = useState("");
  const [reviewerName, setReviewerName] = useState("");
  const [reviewerRole, setReviewerRole] = useState("Owner");
  const [sharePublicly, setSharePublicly] = useState(true);

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        run(
          () => submitPlatformReview({ rating, quote, reviewerName, reviewerRole, sharePublicly }),
          "Thank you for your review!"
        );
      }}
    >
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Your rating</legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((value) => {
            const filled = value <= (hover || rating);
            return (
              <button
                key={value}
                type="button"
                aria-label={`${value} star${value === 1 ? "" : "s"}`}
                aria-pressed={rating === value}
                onClick={() => setRating(value)}
                onMouseEnter={() => setHover(value)}
                className="rounded-md p-1 transition hover:bg-mist"
              >
                <StarIcon className={`size-7 ${filled ? "fill-amber-400 text-amber-400" : "text-black/20"}`} />
              </button>
            );
          })}
        </div>
      </fieldset>
      <Field id="review-quote" label="Your review" description="What has your website or booking done for your business?">
        <Textarea
          id="review-quote"
          value={quote}
          maxLength={REVIEW_QUOTE_MAX}
          rows={4}
          onChange={(event) => setQuote(event.target.value)}
          required
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="review-name" label="Your name">
          <Input id="review-name" value={reviewerName} maxLength={80} onChange={(event) => setReviewerName(event.target.value)} required />
        </Field>
        <Field id="review-role" label="Your role">
          <Input id="review-role" value={reviewerRole} maxLength={80} onChange={(event) => setReviewerRole(event.target.value)} />
        </Field>
      </div>
      <label className="flex items-start gap-3 text-sm">
        <Checkbox checked={sharePublicly} onCheckedChange={(checked) => setSharePublicly(checked === true)} className="mt-0.5" />
        <span>Glam Site Studios can show my review, name and business name on its website.</span>
      </label>
      <div>
        <Button type="submit" disabled={pending || rating === 0}>
          {pending ? "Sending…" : "Send review"}
        </Button>
      </div>
    </form>
  );
}
