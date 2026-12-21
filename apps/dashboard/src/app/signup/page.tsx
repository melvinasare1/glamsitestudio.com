"use client";

import { useState, useTransition } from "react";
import { Loader2Icon } from "lucide-react";
import Link from "next/link";
import { AUTH_INPUT_CLASS, AuthFrame } from "@/components/auth-frame";
import { PasswordInput } from "@/components/password-input";
import { SignInCodeForm } from "@/components/sign-in-code-form";
import { MIN_PASSWORD_LENGTH } from "@/lib/password-rules";
import { sendSignInCode } from "@/lib/sign-in-code";
import { PLATFORM_DOMAIN } from "@glamsite/shared/domain";

/**
 * Email only by default; the owner can also choose a password here so they
 * can log in with it later. Either way the emailed code is still needed once
 * to prove the address is theirs, and the password is saved only after that.
 */
export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    const chosen = usePassword ? String(form.get("password") ?? "") : "";
    if (usePassword) {
      if (chosen.length < MIN_PASSWORD_LENGTH) {
        setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
        return;
      }
      if (chosen !== String(form.get("confirm") ?? "")) {
        setError("Passwords do not match.");
        return;
      }
    }
    setPassword(chosen);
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
    return <SignInCodeForm email={email} password={password} onBack={() => setCheckEmail(false)} />;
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

        {usePassword ? (
          <div className="grid gap-4">
            <label className="block text-sm font-medium">
              Password
              <PasswordInput name="password" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" />
            </label>
            <label className="block text-sm font-medium">
              Confirm password
              <PasswordInput name="confirm" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" />
            </label>
            <p className="text-xs leading-relaxed text-ink-700">
              We&apos;ll still email you a code once to confirm it&apos;s your address. After that you can log in with
              this password.
            </p>
          </div>
        ) : null}

        {error ? <p className="text-sm text-red-700">{error}</p> : null}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-medium text-white transition hover:bg-navy/90 disabled:opacity-60"
        >
          {pending ? <Loader2Icon className="size-4 animate-spin" /> : null}
          {pending ? "Sending your code…" : "Create your website"}
        </button>
        <button
          type="button"
          onClick={() => {
            setUsePassword(!usePassword);
            setError(null);
          }}
          className="text-sm font-medium text-navy hover:underline"
        >
          {usePassword ? "Just use email codes instead" : "Set a password too"}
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
