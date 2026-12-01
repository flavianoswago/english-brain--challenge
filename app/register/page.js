import RegisterForm from "./register-form";
import { isSupabaseConfigured } from "../lib/supabase/config";

export const metadata = {title:"Create student account | English Brain Challenge",description:"Create your English Brain Challenge student account."};

export default function RegisterPage() {
  return <RegisterForm configured={isSupabaseConfigured()} />;
}
