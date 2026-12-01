import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "./config";

export async function createClient(options = {}) {
  if (!isSupabaseConfigured()) return null;

  const cookieStore = await cookies();
  if (typeof options.rememberMe === "boolean") {
    cookieStore.set("ebc_auth_persistence", options.rememberMe ? "persistent" : "session", {
      path:"/",
      sameSite:"lax",
      secure:process.env.NODE_ENV === "production",
      ...(options.rememberMe ? {maxAge:400*24*60*60} : {}),
    });
  }
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            const sessionOnly = cookieStore.get("ebc_auth_persistence")?.value === "session";
            cookiesToSet.forEach(({ name, value, options:cookieOptions }) => {
              const options = {...cookieOptions};
              if (sessionOnly && options.maxAge !== 0) {
                delete options.maxAge;
                delete options.expires;
              }
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components cannot set cookies; proxy.js refreshes the session.
          }
        },
      },
    },
  );
}
