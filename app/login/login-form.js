"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { loginStudent } from "../auth/actions";
import { AuthShell, FormMessage, PasswordInput, SetupMessage } from "../auth/auth-ui";

export default function LoginForm({ configured, reset, callbackError }) {
  const [state, action, pending] = useActionState(loginStudent, null);
  const searchParams = useSearchParams();
  const showResetMessage = reset || searchParams.get("reset") === "sent";
  const showCallbackError = callbackError || searchParams.get("error") === "auth_callback";
  return <AuthShell eyebrow="WELCOME BACK" title="Log in to your account" description="Pick up where you left off and keep your learning streak going." alternate="New to English Brain Challenge?" alternateHref="/register" alternateLabel="Create an account">
    <SetupMessage configured={configured}/>
    {showResetMessage && <div className="auth-message success" role="status">✓<span>If that email belongs to an account, its password reset link is on its way.</span></div>}
    {showCallbackError && <div className="auth-message error" role="alert">!<span>This sign-in or verification link could not be completed. Try again or request a fresh link.</span></div>}
    <form className="auth-form" action={action}>
      <div className="auth-field"><label htmlFor="login-email">Email address</label><input id="login-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></div>
      <PasswordInput name="login-password" fieldName="password" label="Password" autoComplete="current-password"/>
      <div className="auth-login-options"><label className="auth-checkbox"><input type="checkbox" name="remember"/><span>Remember me on this device</span></label><Link href="/forgot-password">Forgot password?</Link></div>
      <FormMessage state={state}/>
      <button className="auth-submit" type="submit" disabled={pending}>{pending ? <><span className="auth-spinner" aria-hidden="true"/> Signing in…</> : <>Log in <span>→</span></>}</button>
    </form>
  </AuthShell>;
}
