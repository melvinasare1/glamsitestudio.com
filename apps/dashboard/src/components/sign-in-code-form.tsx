"use client";

import { useState, useTransition } from "react";
import { Loader2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { AUTH_INPUT_CLASS, AuthFrame } from "@/components/auth-frame";
import { verifySignInCode } from "@/lib/sign-in-code";

/**
 * The "enter the code we emailed you" step, shared by sign-up and log-in.
 * The code was sent by sendSignInCode; this checks it and opens the
 * dashboard. A password chosen on the sign-up page rides along and is saved
 * once the code is accepted.
 */
export function SignInCodeForm({
  email,
  password,
  onBack,
}: {
  email: string;
  password?: string;
  onBack: () => void;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await verifySignInCode(email, code, password || undefined);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      // Signed in, but the password was refused: let them pick another.
      router.replace(result.passwordSaved ? "/" : "/auth/reset-password");
      router.refresh();
    });
  }

  return (
    <AuthFrame
      kicker="Glam Site Studios"
      title="Check your email"
      description={`We've sent a code to ${email}. Enter it below to get into your dashboard.`}
    >
      <form onSubmit={onSubmit} className="mt-8 grid gap-5">
        <label className="block text-sm font-medium">
          Code
          <input
            required
            inputMode="numeric"
            pattern="\d{6,10}"
            maxLength={10}
            autoComplete="one-time-code"
            autoFocus
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 10))}
            className={`${AUTH_INPUT_CLASS} tracking-[0.3em]`}
          />
        </label>

        {error ? <p className="text-sm text-red-700">{error}</p> : null}

        <button
          type="submit"
          disabled={pending || code.length < 6}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-medium text-white transition hover:bg-navy/90 disabled:opacity-60"
        >
          {pending ? <Loader2Icon className="size-4 animate-spin" /> : null}
          {pending ? "Checking…" : "Continue"}
        </button>
      </form>
      <p className="mt-6 text-sm text-ink-700">
        Didn&apos;t get it? Check spam, or{" "}
        <button type="button" onClick={onBack} className="font-medium text-navy hover:underline">
          try again
        </button>
        .
      </p>
    </AuthFrame>
  );
}
