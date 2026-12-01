import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "./config";

export async function updateSession(request) {
  if (!isSupabaseConfigured()) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          const sessionOnly = request.cookies.get("ebc_auth_persistence")?.value === "session";
          cookiesToSet.forEach(({ name, value, options:cookieOptions }) => {
            const options = {...cookieOptions};
            if (sessionOnly && options.maxAge !== 0) {
              delete options.maxAge;
              delete options.expires;
            }
            response.cookies.set(name, value, options);
          });
          Object.entries(headers || {}).forEach(([name, value]) => response.headers.set(name, value));
        },
      },
    },
  );

  await supabase.auth.getClaims();
  return response;
}
