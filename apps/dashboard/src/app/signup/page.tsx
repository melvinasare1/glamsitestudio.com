"use client";

import { useState, useTransition } from "react";
import { Loader2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTH_INPUT_CLASS, AuthFrame } from "@/components/auth-frame";
import { startSignup, verifySignupCode } from "./actions";

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await startSignup(email);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (result.checkEmail) {
        setCheckEmail(true);
        return;
      }
      router.replace("/");
      router.refresh();
    });
  }

  function onSubmitCode(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await verifySignupCode(email, code);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.replace("/");
      router.refresh();
    });
  }

  if (checkEmail) {
    return (
      <AuthFrame
        kicker="Glam Site Studios"
        title="Check your email"
        description={`We've sent a 6-digit code to ${email}. Enter it below to get into your dashboard.`}
      >
        <form onSubmit={onSubmitCode} className="mt-8 grid gap-5">
          <label className="block text-sm font-medium">
            Code
            <input
              required
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              autoComplete="one-time-code"
              autoFocus
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              className={`${AUTH_INPUT_CLASS} tracking-[0.3em]`}
            />
          </label>

          {error ? <p className="text-sm text-red-700">{error}</p> : null}

          <button
            type="submit"
            disabled={pending || code.length !== 6}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-medium text-white transition hover:bg-navy/90 disabled:opacity-60"
          >
            {pending ? <Loader2Icon className="size-4 animate-spin" /> : null}
            {pending ? "Checking…" : "Continue"}
          </button>
        </form>
        <p className="mt-6 text-sm text-ink-700">
          Didn&apos;t get it? Check spam, or{" "}
          <button
            type="button"
            onClick={() => {
              setCheckEmail(false);
              setCode("");
              setError(null);
            }}
            className="font-medium text-navy hover:underline"
          >
            try again
          </button>
          .
        </p>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      kicker="Glam Site Studios"
      title="Create your website"
      description="Just your email to start. Add your business details and customise your site once you're in. Pay only when you're ready to go live."
    >
      <form onSubmit={onSubmit} className="mt-8 grid gap-5">
        <label className="block text-sm font-medium">
          Email
          <input
            required
            type="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={AUTH_INPUT_CLASS}
          />
        </label>

        {error ? <p className="text-sm text-red-700">{error}</p> : null}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-medium text-white transition hover:bg-navy/90 disabled:opacity-60"
        >
          {pending ? <Loader2Icon className="size-4 animate-spin" /> : null}
          {pending ? "Creating your dashboard…" : "Create your website"}
        </button>
        <p className="text-sm text-ink-700">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-navy hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </AuthFrame>
  );
}
