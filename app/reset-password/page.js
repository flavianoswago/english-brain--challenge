import { redirect } from "next/navigation";
import ResetPasswordForm from "./reset-password-form";
import { isSupabaseConfigured } from "../lib/supabase/config";
import { createClient } from "../lib/supabase/server";
import { Suspense } from "react";

export const metadata = {title:"Choose a new password | English Brain Challenge",description:"Set a new password for your student account."};

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="auth-loading" role="status">Checking your password reset link…</div>}><VerifiedResetPasswordPage /></Suspense>;
}

async function VerifiedResetPasswordPage() {
  const configured = isSupabaseConfigured();
  if (configured) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (!data?.claims) redirect("/forgot-password");
  }
  return <ResetPasswordForm configured={configured}/>;
}
