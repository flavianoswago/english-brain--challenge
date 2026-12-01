"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "../auth/actions";
import { AuthShell, FormMessage, SetupMessage } from "../auth/auth-ui";

export default function ForgotPasswordForm({ configured }) {
  const [state, action, pending] = useActionState(requestPasswordReset, null);
  return <AuthShell eyebrow="ACCOUNT RECOVERY" title="Reset your password" description="Enter the email address you used to register. We’ll send a secure reset link if it matches an account." alternate="Remember your password?" alternateHref="/login" alternateLabel="Back to login">
    <SetupMessage configured={configured}/>
    <form className="auth-form" action={action}>
      <div className="auth-field"><label htmlFor="reset-email">Email address</label><input id="reset-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></div>
      <FormMessage state={state}/>
      <button className="auth-submit" type="submit" disabled={pending}>{pending ? <><span className="auth-spinner" aria-hidden="true"/> Sending link…</> : <>Send reset link <span>→</span></>}</button>
      {state?.success && <p className="auth-helper-note">For account privacy, this confirmation does not reveal whether that email is registered.</p>}
    </form>
  </AuthShell>;
}
