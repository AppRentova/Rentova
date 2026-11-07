"use client";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { siteUrl, supabase } from "../../lib/supabase";

export function RegisterPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [oauthError, setOauthError] = useState("");
  const [busy, setBusy] = useState(false);
  const google = async () => {
    setOauthError("");
    if (!supabase) { setOauthError("Authentication is not configured. Add the Supabase environment variables first."); return; }
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${siteUrl || window.location.origin}/auth/callback?next=/profile` } });
    if (error) setOauthError(error.message);
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget); const password = String(form.get("password"));
    if (password !== String(form.get("confirmPassword"))) { setMessage("Passwords do not match."); setBusy(false); return; }
    if (!supabase) { setMessage("Authentication is not configured. Add the Supabase environment variables first."); setBusy(false); return; }
    try {
      const { data, error } = await supabase.auth.signUp({ email: String(form.get("email")), password, options: { data: { full_name: String(form.get("fullName")) }, emailRedirectTo: `${window.location.origin}/auth/callback?next=/profile` } });
      if (error) { setMessage(error.message); setBusy(false); return; }
      if (data.session) { router.push("/profile"); router.refresh(); return; }
      setMessage("Account created. Check your email to confirm your address, then sign in."); setBusy(false);
    } catch { setMessage("Could not reach authentication service. Check your Supabase project configuration."); setBusy(false); }
  };
  return <main className="login-page register-page"><section className="login-image-panel" aria-label="Join Rentova"><Image src="/vehicles/car-two.png" alt="A Rentova car in Istanbul" fill priority sizes="(max-width: 800px) 100vw, 50vw" /><Link className="login-back" href="/" aria-label="Back to Rentova"><ArrowLeft /></Link><div><strong>Rentova</strong><p>Create one account to book nearby cars and manage your trips.</p></div></section><section className="login-form-panel"><div className="login-form-wrap"><h1>Create account</h1><p>Already registered? <Link href="/login">Sign in</Link></p><button className="oauth-button" type="button" onClick={google}><span className="google-mark" aria-hidden="true">G</span>Continue with Google</button>{oauthError && <p className="login-message" role="alert">{oauthError}</p>}<div className="auth-divider"><span>or create with email</span></div><form onSubmit={submit}><label><span>Full name</span><input type="text" name="fullName" autoComplete="name" required /></label><label><span>Email address</span><input type="email" name="email" autoComplete="email" required /></label><label><span>Password</span><input type="password" name="password" autoComplete="new-password" minLength={6} required /></label><label><span>Confirm password</span><input type="password" name="confirmPassword" autoComplete="new-password" minLength={6} required /></label><button className="login-submit" type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>{message && <p className="login-message" role="alert">{message}</p>}</form></div></section></main>;
}
