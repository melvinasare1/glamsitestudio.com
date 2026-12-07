"use client";

import { useState } from "react";
import { PLATFORM_DOMAIN, slugify } from "@glamsite/shared/domain";
import { Field } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAction } from "@/lib/use-action";
import { saveSlug } from "./actions";

/** Edits the {slug}.glamsitestudio.com part of the site's address. */
export function SlugForm({ slug, isLive }: { slug: string; isLive: boolean }) {
  const [value, setValue] = useState(slug);
  const { pending, run } = useAction();
  const preview = slugify(value) || slug;
  const changed = preview !== slug;

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => saveSlug(value), "Web address saved");
      }}
    >
      <Field
        id="d-slug"
        label="Your web address"
        description={
          <>
            Your site will be at <span className="font-medium text-foreground">{preview}.{PLATFORM_DOMAIN}</span>
            {changed && isLive ? ". Your old address will stop working, so update any links you've shared." : "."}
          </>
        }
      >
        <div className="flex items-center gap-2">
          <Input
            id="d-slug"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={63}
            autoComplete="off"
            spellCheck={false}
            className="max-w-xs"
          />
          <span className="text-sm text-muted-foreground">.{PLATFORM_DOMAIN}</span>
        </div>
      </Field>
      <div>
        <Button type="submit" loading={pending} disabled={!changed}>
          {pending ? "Saving…" : "Save web address"}
        </Button>
      </div>
    </form>
  );
}
