"use client";

import { useActionState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { signInAction, type LoginState } from "@/app/admin/login/actions";
import { ThemeToggle } from "@/components/theme-toggle";

const initialState: LoginState = {};

export function LoginForm({ supabaseConfigured }: { supabaseConfigured: boolean }) {
  const [state, action, pending] = useActionState(signInAction, initialState);
  return <div className="login-wrap"><div className="login-card">
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><Link className="brand" href="/">ABUBAKR<span>.</span>DEV</Link><ThemeToggle /></div>
    <div style={{ marginTop: 37, width: 43, height: 43, display: "grid", placeItems: "center", borderRadius: 13, color: "var(--accent)", background: "var(--accent-soft)" }}><LockKeyhole size={20} /></div>
    <h1>Welcome back.</h1><p>Sign in to manage your portfolio. Access is limited to authorized admin accounts.</p>
    {!supabaseConfigured && <div className="login-notice" role="status"><strong>Supabase connection is missing.</strong><span>Create <code>.env.local</code> in the project root using <code>.env.example</code>, add your Project URL and Publishable key, then restart <code>npm run dev</code>.</span></div>}
    <form action={action}>
      <div className="field"><label htmlFor="email">Admin email</label><input id="email" name="email" type="email" autoComplete="username" placeholder="you@example.com" required /></div>
      <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" placeholder="Your password" required /></div>
      {state.error && <div className="login-error" role="alert">{state.error}</div>}
      <button className="button-primary" type="submit" disabled={pending} style={{ width: "100%", marginTop: 4 }}>{pending ? "Signing in..." : "Sign in"} <ArrowRight size={15} /></button>
    </form>
    <div style={{ marginTop: 23, color: "var(--muted-2)", fontSize: 10, display: "flex", alignItems: "center", gap: 6 }}><ArrowLeft size={11} /><Link href="/">Back to portfolio</Link></div>
  </div></div>;
}
