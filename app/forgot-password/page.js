import ForgotPasswordForm from "./forgot-password-form";
import { isSupabaseConfigured } from "../lib/supabase/config";

export const metadata = {title:"Reset your password | English Brain Challenge",description:"Request a password reset for your student account."};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm configured={isSupabaseConfigured()}/>;
}
