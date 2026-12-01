"use client";

import { useActionState } from "react";
import { registerStudent } from "../auth/actions";
import { AuthShell, FormMessage, PasswordInput, SetupMessage } from "../auth/auth-ui";

export default function RegisterForm({ configured }) {
  const [state, action, pending] = useActionState(registerStudent, null);
  return <AuthShell eyebrow="MAKE THIS SPACE YOURS" title="Create your account" description="A few details are all it takes to save your learning journey." alternate="Already have an account?" alternateHref="/login" alternateLabel="Log in">
    <SetupMessage configured={configured}/>
    <form className="auth-form" action={action}>
      <div className="auth-field"><label htmlFor="register-name">Full name</label><input id="register-name" name="fullName" type="text" autoComplete="name" minLength={2} maxLength={100} placeholder="Your name" required/></div>
      <div className="auth-field"><label htmlFor="register-email">Email address</label><input id="register-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></div>
      <PasswordInput name="register-password" fieldName="password" label="Password" autoComplete="new-password" minLength={8}/>
      <PasswordInput name="confirmPassword" label="Confirm password" autoComplete="new-password" minLength={8}/>
      <label className="auth-checkbox"><input type="checkbox" name="terms" required/><span>I agree to the Terms and Conditions.</span></label>
      <FormMessage state={state}/>
      <button className="auth-submit" type="submit" disabled={pending}>{pending ? <><span className="auth-spinner" aria-hidden="true"/> Creating account…</> : <>Create account <span>→</span></>}</button>
      <p className="auth-password-hint">Use at least 8 characters, including a letter and a number.</p>
    </form>
  </AuthShell>;
}
