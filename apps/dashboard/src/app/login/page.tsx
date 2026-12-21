"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTH_INPUT_CLASS, AuthFrame } from "@/components/auth-frame";
import { PasswordInput } from "@/components/password-input";
import { SignInCodeForm } from "@/components/sign-in-code-form";
import { sendSignInCode } from "@/lib/sign-in-code";
import { createClient } from "@glamsite/shared/supabase/client";
import { requestPasswordReset } from "./actions";

/**
 * Two ways in: a code emailed to the owner (the default, since a
 * password is optional at sign-up), or a password they chose on sign-up
 * or later with "Set or reset password".
 */

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [usePassword, setUsePassword] = useState(false);
  const [codeSent, setCodeSent] = useState(false);

  async function handleSendCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const result = await sendSignInCode(email);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setCodeSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send a code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    const form = e.currentTarget;
    const password = String(new FormData(form).get("password") ?? "");

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(
          signInError.message === "Invalid login credentials"
            ? "Wrong email or password. If you've never set a password, email yourself a code instead."
            : signInError.message
        );
        return;
      }
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword() {
    setError(null);
    setNotice(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Enter your email first, then we'll send you a link to set a password.");
      return;
    }

    setResetting(true);
    try {
      const result = await requestPasswordReset(trimmed);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNotice("Check your inbox for a link to choose a new password.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send a reset email.");
    } finally {
      setResetting(false);
    }
  }

  if (codeSent) {
    return <SignInCodeForm email={email.trim()} onBack={() => setCodeSent(false)} />;
  }

  return (
    <AuthFrame
      kicker="Glam Site Studios"
      title="Log in to your dashboard"
      description="We'll email you a code to log in, or use your password if you've set one."
    >
      <form
        onSubmit={usePassword ? handleSubmit : handleSendCode}
        className="mt-8 space-y-5 rounded-2xl border border-black/8 bg-white p-6 shadow-card"
      >
        <label className="block">
          <span className="text-sm font-medium">Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={AUTH_INPUT_CLASS}
          />
        </label>

        {usePassword ? (
          <div>
            <label className="block">
              <span className="text-sm font-medium">Password</span>
              <PasswordInput name="password" required autoComplete="current-password" />
            </label>
            <button
              type="button"
              onClick={handleResetPassword}
              disabled={loading || resetting}
              className="mt-2 text-sm font-medium text-navy hover:underline disabled:opacity-50"
            >
              {resetting ? "Sending the link…" : "Set or reset password"}
            </button>
          </div>
        ) : null}

        {error ? <p className="text-sm text-delta-down">{error}</p> : null}
        {notice ? <p className="text-sm text-delta-up">{notice}</p> : null}

        <button
          type="submit"
          disabled={loading || resetting}
          className="w-full rounded-full bg-navy px-6 py-2.5 text-sm font-medium text-white transition hover:bg-navy/90 disabled:opacity-50"
        >
          {usePassword ? (loading ? "Logging in…" : "Log in") : loading ? "Sending your code…" : "Email me a code"}
        </button>

        <button
          type="button"
          onClick={() => {
            setUsePassword(!usePassword);
            setError(null);
            setNotice(null);
          }}
          className="w-full text-sm font-medium text-navy hover:underline"
        >
          {usePassword ? "Email me a code instead" : "Use a password instead"}
        </button>
      </form>

      <p className="mt-8 text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/signup" className="font-medium text-navy hover:underline">
          Get your website
        </Link>
      </p>
    </AuthFrame>
  );
}
