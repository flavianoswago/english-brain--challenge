import LoginForm from "./login-form";
import { isSupabaseConfigured } from "../lib/supabase/config";
import { Suspense } from "react";

export const metadata = {title:"Student login | English Brain Challenge",description:"Sign in to your English Brain Challenge student account."};

export default function LoginPage() {
  return <Suspense fallback={<div className="auth-loading" role="status">Opening sign in…</div>}><LoginForm configured={isSupabaseConfigured()} /></Suspense>;
}
