"use server";

import { headers } from "next/headers";
import { sendEmail, signInCodeEmail } from "@glamsite/shared/email";
import { requestIp, withinRateLimit } from "@glamsite/shared/rate-limit";
import { createAdminClient } from "@glamsite/shared/supabase/admin";
import { createClient } from "@glamsite/shared/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { createDraftBusiness } from "@/lib/create-business";
import { MIN_PASSWORD_LENGTH } from "@/lib/password-rules";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Supabase sets the code length per project (this one sends 8 digits).
const CODE_RE = /^\d{6,10}$/;

export type SignInCodeResult = { ok: true } | { ok: false; error: string };
/** passwordSaved is false only when a password was asked for and couldn't be saved. */
export type VerifySignInCodeResult = { ok: true; passwordSaved: boolean } | { ok: false; error: string };

/**
 * Emails a one-time numeric code that signs this email in, used by both
 * the sign-up and log-in pages. A brand-new email gets an account here,
 * but nobody is signed in until they type the code back
 * (verifySignInCode), so an account can only ever be reached from its own
 * inbox. Before, a new email was signed straight in, which let anyone sign
 * up with someone else's address and wait for them to arrive.
 *
 * The code goes through our own Resend sender, not Supabase's auth email
 * (which isn't configured to send).
 */
export async function sendSignInCode(rawEmail: string): Promise<SignInCodeResult> {
  const email = rawEmail.trim().toLowerCase();
  if (!email || !EMAIL_RE.test(email)) return { ok: false, error: "Enter a valid email." };

  // Each code is an email we send, so cap how often one address, or one
  // visitor, can ask.
  const ip = requestIp(await headers());
  const allowed =
    (await withinRateLimit(`signin-code:email:${email}`, 15 * 60, 5)) &&
    (await withinRateLimit(`signin-code:ip:${ip}`, 15 * 60, 20));
  if (!allowed) return { ok: false, error: "Too many codes requested. Wait a few minutes and try again." };

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { ok: false, error: "Sign-in isn't configured yet. Contact support." };
  }

  // Creates the login if the email is new, or finds the existing one. The
  // link itself is never used; only its emailed code is.
  const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  if (linkError || !link?.properties?.email_otp) {
    console.error("[sign-in] generateLink failed", linkError);
    return { ok: false, error: "Couldn't send your code. Try again." };
  }

  const sent = await sendEmail({ to: email, ...signInCodeEmail(link.properties.email_otp) });
  if (!sent) {
    console.error("[sign-in] could not email sign-in code");
    return { ok: false, error: "Couldn't send your code. Try again." };
  }
  return { ok: true };
}

/**
 * Checks the code from sendSignInCode and signs this browser in. An owner
 * without a site yet (a new account, or one whose first sign-up failed
 * halfway) gets their draft site now.
 *
 * A password chosen on the sign-up page is saved only here, after the code
 * proves the inbox is theirs, so a password can never be put on someone
 * else's email.
 */
export async function verifySignInCode(
  rawEmail: string,
  rawCode: string,
  password?: string
): Promise<VerifySignInCodeResult> {
  const email = rawEmail.trim().toLowerCase();
  const code = rawCode.trim();
  if (!CODE_RE.test(code)) return { ok: false, error: "Enter the code from your email." };
  if (password && password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` };
  }

  // At least a million possible codes: without a cap they could be guessed. Our
  // server makes every verify call, so Supabase's own per-IP limit would
  // see one shared address and can't do this.
  if (!(await withinRateLimit(`signin-verify:email:${email}`, 15 * 60, 10))) {
    return { ok: false, error: "Too many tries. Request a new code in a few minutes." };
  }

  const supabase = await createClient();
  // "email" accepts both kinds of code generateLink can issue: a new
  // account's confirmation code and an existing account's sign-in code.
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
  if (error) {
    console.error("[sign-in] verifyOtp failed", error);
    return { ok: false, error: "That code is wrong or expired. Try again." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user && !isAdminEmail(user.email) && !(await createDraftBusiness(user.id, user.email ?? email))) {
    return { ok: false, error: "Something went wrong setting up your site. Try again." };
  }

  if (!password) return { ok: true, passwordSaved: true };
  // They're signed in by now, so a refused password (e.g. a stricter rule
  // set in Supabase) shouldn't block them: the form sends them to choose
  // another on the set-password page instead.
  const { error: passwordError } = await supabase.auth.updateUser({ password });
  if (passwordError) console.error("[sign-in] saving sign-up password failed", passwordError);
  return { ok: true, passwordSaved: !passwordError };
}
