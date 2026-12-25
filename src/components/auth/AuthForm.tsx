"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { authClient, safeNext, useSession } from "@/lib/auth-client";
import { REWARDS } from "@/lib/rewards";
import { SITE } from "@/lib/site";
import type { GoogleState } from "@/lib/server/auth";
import { GoogleButton, googleError } from "./GoogleButton";

export type Mode = "login" | "signup" | "forgot" | "reset";
const COPY: Record<Mode, { title: string; note: string; button: string }> = {
  login: { title: "Log in", note: "Pick up your resumes where you left them. Logging in here logs you out on your other devices.", button: "Log in" },
  signup: { title: "Create your free account", note: "Save your resumes and open them on any device. Building is free; you pay only to download.", button: "Create account" },
  forgot: { title: "Reset your password", note: "Enter your email and we will send a link to choose a new one.", button: "Send the link" },
  reset: { title: "Choose a new password", note: "You will be logged out on your other devices.", button: "Save password" },
};
const Input = ({ label, name, type = "text", auto, hint, min }: { label: string; name: string; type?: string; auto: string; hint?: string; min?: number }) => (
  <div><label className="label" htmlFor={name}>{label}</label><input id={name} name={name} type={type} required minLength={min} maxLength={type === "password" ? 128 : 200} autoComplete={auto} aria-describedby={hint && `${name}-h`} className="field !py-3" />{hint && <p id={`${name}-h`} className="mt-1 text-sm text-soft">{hint}</p>}</div>
);
export function AuthForm({ mode, google, mail, confirm, invited }: { mode: Mode; google: GoogleState; mail: boolean; confirm: boolean; invited?: boolean }) {
  const q = useSearchParams(), next = safeNext(q.get("next")), token = q.get("token") ?? "";
  const [busy, setBusy] = useState(false), [error, setError] = useState(q.get("google") ? googleError(q.get("error")) : q.get("error") ? "That link has expired or was already used. Ask for a new one." : ""), [done, setDone] = useState<ReactNode>(null);
  const keep = q.get("next") ? `?next=${encodeURIComponent(next)}` : "";
  const c = COPY[mode], { data: session } = useSession(), inAlready = Boolean(session) && (mode === "login" || mode === "signup");
  // Someone who is logged in has nothing to do here.
  useEffect(() => { if (inAlready) window.location.replace(next); }, [inAlready, next]);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? ""), email = v("email").trim();
    setBusy(true); setError("");
    try {
      const r = mode === "login" ? await authClient.signIn.email({ email, password: v("password") })
        : mode === "signup" ? await authClient.signUp.email({ name: v("name").trim(), email, password: v("password"), callbackURL: next })
        : mode === "forgot" ? await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" })
        : await authClient.resetPassword({ newPassword: v("password"), token });
      if (r.error) {
        const code = r.error.code ?? "";
        setError(r.error.status === 429 ? "Too many tries. Wait a minute and try again."
          : /INVALID_EMAIL_OR_PASSWORD/.test(code) ? "That email and password do not match. Check both, or reset your password."
          : /USER_ALREADY_EXISTS/.test(code) ? "An account with this email exists already. Log in instead."
          : /EMAIL_NOT_VERIFIED/.test(code) ? "Confirm your email first. We just sent you a new link."
          : /INVALID_TOKEN/.test(code) ? "That link has expired or was already used. Ask for a new one."
          : r.error.message || "Something went wrong. Try again.");
      } else if (mode === "forgot") setDone(mail ? <>If {email} has an account, a link is on its way. It works for one hour. If you do not see it, look in your spam folder.</> : process.env.NODE_ENV === "production" ? <>We cannot send reset links yet. If your email is a Google account, <Link className="font-semibold underline" href="/login">log in with Google</Link> instead. Otherwise write to {SITE.email}.</> : <>Email is not set up yet. While developing, the link is printed in the terminal running the site.</>);
      else if (mode === "reset") setDone(<>Your new password is saved. <Link className="font-semibold underline" href="/login">Log in</Link></>);
      else if (mode === "signup" && confirm) setDone(<>Almost done. We sent a link to {email}. Open it to finish.</>);
      else { window.location.assign(next); return; }
    } catch { setError("The site could not be reached. Check your connection and try again."); }
    setBusy(false);
  };
  return (
    <div className="w-full max-w-[440px] rounded-3xl bg-white p-7 shadow-[0_10px_50px_#10111418] sm:p-10">
      <h1 className="display text-[32px]">{c.title}</h1><p className="mb-6 mt-2 text-soft">{c.note}</p>
      {invited && !done && <p className="mb-6 rounded-2xl bg-lime px-4 py-3 font-medium">A friend invited you. You get {REWARDS.welcome}% off a download when you join.</p>}
      {done ? <p role="status" className="rounded-xl bg-[#e4f8e8] px-4 py-3">{done}</p> : mode === "reset" && !token ? <p className="rounded-xl bg-[#fbe6e4] px-4 py-3 text-danger">{error || "This page needs the link from your email."} <Link className="font-semibold underline" href="/forgot-password">Get a new link</Link></p> : (
        <>
          {google !== "off" && (mode === "login" || mode === "signup") && <><GoogleButton state={google} next={next} /><p className="my-5 flex items-center gap-3 text-sm text-soft before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or use your email</p></>}
          <form className="space-y-4" onSubmit={submit}>
            {mode === "signup" && <Input label="Full name" name="name" auto="name" />}
            {mode !== "reset" && <Input label="Email" name="email" type="email" auto="email" />}
            {mode !== "forgot" && <Input label={mode === "reset" ? "New password" : "Password"} name="password" type="password" auto={mode === "login" ? "current-password" : "new-password"} min={mode === "login" ? undefined : 8} hint={mode === "login" ? undefined : "At least 8 characters"} />}
            <p role="alert" className={error ? "rounded-xl bg-[#fbe6e4] px-4 py-3 text-danger" : "hidden"}>{error}</p>
            <button className="btn btn-main btn-lg w-full" disabled={busy}>{busy ? "One moment" : c.button}</button>
          </form>
        </>
      )}
      <div className="mt-6 space-y-2 text-soft">
        {mode === "login" && <><p><Link className="font-semibold text-ink underline" href="/forgot-password">Forgot your password?</Link></p><p>New here? <Link className="font-semibold text-ink underline" href={`/signup${keep}`}>Create a free account</Link></p></>}
        {mode === "signup" && <><p>Have an account? <Link className="font-semibold text-ink underline" href={`/login${keep}`}>Log in</Link></p><p className="text-sm">By creating an account you agree to the <Link className="underline" href="/terms">terms</Link> and <Link className="underline" href="/privacy">privacy policy</Link>.</p></>}
        {mode === "forgot" && <p><Link className="font-semibold text-ink underline" href="/login">Back to log in</Link></p>}
      </div>
    </div>
  );
}
