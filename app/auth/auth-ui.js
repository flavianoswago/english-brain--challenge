"use client";

import { useState } from "react";
import Link from "next/link";

export function AuthShell({ eyebrow, title, description, children, alternate, alternateHref, alternateLabel }) {
  return <main className="auth-page"><header className="auth-header"><Link href="/" className="brand" aria-label="English Brain Challenge home"><span className="brand-mark">eb<span>.</span></span><span className="brand-name">english brain<br/>challenge</span></Link><Link href="/" className="auth-home-link">← Home</Link></header><div className="auth-layout"><aside className="auth-welcome-panel"><div className="auth-eyebrow"><span/> A LITTLE LEARNING GOES A LONG WAY</div><h1>Grow your English,<br/><em>one step at a time.</em></h1><p>Save your place, celebrate learning milestones, and keep building confidence with every lesson.</p><div className="auth-illustration" aria-hidden="true"><div className="auth-book"><small>YOUR NEXT</small><strong>aha!<br/><i>moment.</i></strong><span>learn · practice · grow</span></div><span className="auth-spark auth-spark-one">✦</span><span className="auth-spark auth-spark-two">Aa</span><span className="auth-spark auth-spark-three">✓</span></div><div className="auth-trust-note"><span>◉</span> Your learning stays yours.</div></aside><section className="auth-form-panel"><div className="auth-form-heading"><div className="auth-eyebrow">{eyebrow}</div><h2>{title}</h2><p>{description}</p></div>{children}<div className="auth-alternate">{alternate} <Link href={alternateHref}>{alternateLabel}</Link></div><div className="auth-form-foot"><Link href="/">English Brain Challenge</Link><span>Secure sign-in powered by Supabase</span></div></section></div></main>;
}

export function PasswordInput({ name, fieldName = name, label, autoComplete, required = true, minLength = 0 }) {
  const [visible, setVisible] = useState(false);
  return <div className="auth-field"><label htmlFor={name}>{label}</label><div className="auth-password-wrap"><input id={name} name={fieldName} type={visible ? "text" : "password"} autoComplete={autoComplete} required={required} minLength={minLength || undefined} /><button type="button" onClick={() => setVisible((current) => !current)} aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`} aria-pressed={visible}>{visible ? "Hide" : "Show"}</button></div></div>;
}

export function FormMessage({ state }) {
  if (!state?.error && !state?.success) return null;
  const success = Boolean(state.success);
  return <div className={`auth-message ${success ? "success" : "error"}`} role={success ? "status" : "alert"}>{success ? "✓" : "!"}<span>{state.success || state.error}</span></div>;
}

export function SetupMessage({ configured }) {
  if (configured) return null;
  return <div className="auth-setup-message" role="status"><strong>Supabase setup needed</strong><span>Copy .env.example to .env.local, add your project URL and publishable key, then restart the development server.</span></div>;
}
