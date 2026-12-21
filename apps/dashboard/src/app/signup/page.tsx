"use client";

import { useState, useTransition } from "react";
import { Loader2Icon } from "lucide-react";
import Link from "next/link";
import { AUTH_INPUT_CLASS, AuthFrame } from "@/components/auth-frame";
import { SignInCodeForm } from "@/components/sign-in-code-form";
import { sendSignInCode } from "@/lib/sign-in-code";
import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await sendSignInCode(email);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setCheckEmail(true);
    });
  }

  if (checkEmail) {
    return <SignInCodeForm email={email} onBack={() => setCheckEmail(false)} />;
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
          {pending ? "Sending your code…" : "Create your website"}
        </button>
        <p className="text-xs leading-relaxed text-ink-700">
          By creating your website you agree to our{" "}
          <a href={`https://${PLATFORM_DOMAIN}/terms`} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-navy">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href={`https://${PLATFORM_DOMAIN}/privacy`} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-navy">
            Privacy Policy
          </a>
          .
        </p>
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
