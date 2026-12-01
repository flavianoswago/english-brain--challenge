"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { logoutStudent } from "./actions";
import { createClient } from "../lib/supabase/client";

export default function AuthNav({ className = "" }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getUser().then(({ data }) => { if (active) setUser(data.user); }).catch(() => { if (active) setUser(null); });
    const { data:{subscription} } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user || null);
    });
    return () => { active = false; subscription.unsubscribe(); };
  },[]);

  return <span className={`auth-nav ${className}`}>
    {user ? <><Link href="/dashboard">Dashboard</Link><form action={logoutStudent}><button type="submit">Log out</button></form></> : <><Link href="/login">Log in</Link><Link href="/register" className="auth-nav-register">Register</Link></>}
  </span>;
}
