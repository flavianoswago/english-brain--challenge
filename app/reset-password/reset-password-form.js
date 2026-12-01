"use client";

import { useActionState } from "react";
import { setNewPassword } from "../auth/actions";
import { AuthShell, FormMessage, PasswordInput, SetupMessage } from "../auth/auth-ui";

export default function ResetPasswordForm({ configured }) {
  const [state, action, pending] = useActionState(setNewPassword, null);
  return <AuthShell eyebrow="SECURE ACCOUNT RECOVERY" title="Choose a new password" description="Create a new password to finish recovering your account." alternate="Back to login?" alternateHref="/login" alternateLabel="Log in">
    <SetupMessage configured={configured}/>
    <form className="auth-form" action={action}>
      <PasswordInput name="new-password" fieldName="password" label="New password" autoComplete="new-password" minLength={8}/>
      <PasswordInput name="confirm-new-password" fieldName="confirmPassword" label="Confirm new password" autoComplete="new-password" minLength={8}/>
      <FormMessage state={state}/>
      <button className="auth-submit" type="submit" disabled={pending}>{pending ? <><span className="auth-spinner" aria-hidden="true"/> Updating password…</> : <>Save new password <span>→</span></>}</button>
      <p className="auth-password-hint">Use at least 8 characters, including a letter and a number.</p>
    </form>
  </AuthShell>;
}
