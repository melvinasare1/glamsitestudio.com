"use server";

import { sendEmail, signInCodeEmail } from "@glamsite/shared/email";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { createClient } from "@glamsite/shared/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { createDraftBusiness } from "@/lib/create-business";

const CODE_RE = /^\d{6}$/;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type SignupResult = { ok: true; checkEmail: boolean } | { ok: false; error: string };

/**
 * Shopify-style sign-up: email only, no plan choice, no payment. For a
 * brand-new email, creates the login and an empty draft business
 * immediately, then signs the owner into this browser so the very next
 * screen is their dashboard. Everything in the dashboard is open from day
 * one — the only thing gated on payment is launching the site (see
 * (owner)/actions.ts launchSite()).
 *
 * For an email that already has an account, we must NOT sign the requester
 * in directly: generateLink() happily mints a valid login token for
 * whichever account owns that email, new or not, and redeeming it
 * server-side (as this used to do unconditionally) let anyone who merely
 * knew a salon owner's email address get logged into that owner's dashboard
 * — no inbox access required. So for an existing email we only email a
 * one-time code (via our own Resend sender, not Supabase's unconfigured auth
 * email) and ask the requester to enter it on this page — see
 * verifySignupCode() below — which is what actually proves they are the
 * account's owner.
 */
export async function startSignup(rawEmail: string): Promise<SignupResult> {
  const email = rawEmail.trim().toLowerCase();
  if (!email || !EMAIL_RE.test(email)) return { ok: false, error: "Enter a valid email." };

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { ok: false, error: "Sign-up isn't configured yet. Contact support." };
  }

  // Creates the auth user if they're new, or finds them if they've signed up
  // before. GoTrue records the request under "signup" for a brand-new email
  // and "magiclink" for one that already has an account — that distinction
  // is exactly what tells us whether it's safe to sign the requester in
  // immediately below.
  const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  if (linkError || !link?.properties?.hashed_token || !link.user) {
    console.error("[signup] generateLink failed", linkError);
    return { ok: false, error: "Couldn't create your account. Try again." };
  }
  const ownerId = link.user.id;
  const isNewAccount = link.properties.verification_type === "signup";

  if (!isNewAccount) {
    // Existing account: email a one-time code and stop. The code only works
    // once the requester enters it themselves on this page (verifySignupCode
    // below), which is what proves they actually have inbox access.
    const sent = await sendEmail({ to: email, ...signInCodeEmail(link.properties.email_otp) });
    if (!sent) {
      console.error("[signup] could not email sign-in code");
      return { ok: false, error: "Couldn't send your sign-in code. Try again." };
    }
    return { ok: true, checkEmail: true };
  }

  // Brand-new account: nobody can be impersonated yet, so it's safe to
  // redeem the token ourselves and sign the requester straight in.
  const supabase = await createClient();
  const { error: verifyError } = await supabase.auth.verifyOtp({
    type: link.properties.verification_type,
    token_hash: link.properties.hashed_token,
  });
  if (verifyError) {
    console.error("[signup] verifyOtp failed", verifyError);
    return { ok: false, error: "Couldn't sign you in. Try again." };
  }

  if (!(await createDraftBusiness(ownerId, email))) {
    return { ok: false, error: "Something went wrong setting up your site. Try again." };
  }
  return { ok: true, checkEmail: false };
}

/** Redeems the code emailed by startSignup() for an existing account and signs the requester in. */
export async function verifySignupCode(rawEmail: string, rawCode: string): Promise<SignupResult> {
  const email = rawEmail.trim().toLowerCase();
  const code = rawCode.trim();
  if (!CODE_RE.test(code)) return { ok: false, error: "Enter the 6-digit code from your email." };

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "magiclink" });
  if (error) {
    console.error("[signup] verifySignupCode failed", error);
    return { ok: false, error: "That code is wrong or expired. Try again." };
  }
  // An account whose first sign-up failed before its site was created:
  // finish the job now rather than leave them with a login and no site.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user && !isAdminEmail(user.email)) await createDraftBusiness(user.id, user.email ?? email);
  return { ok: true, checkEmail: false };
}
