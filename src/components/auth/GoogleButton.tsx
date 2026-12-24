"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import type { GoogleState } from "@/lib/server/auth";

/** What went wrong when Google sent the person back without logging them in. */
export const googleError = (code: string | null) => (code === "account_not_linked" ? "Google has not confirmed this email address, so it cannot open the account that uses it. Log in with your password instead." : "The Google login did not finish. Try again, or use your email.");
export function GoogleButton({ state, next }: { state: GoogleState; next: string }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const go = async () => {
    if (state !== "on") { setError("Google login is not switched on yet. It needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Use an email for now."); return; }
    setBusy(true); setError("");
    const failed = "Google could not be reached. Try again, or use your email.";
    try {
      const r = await authClient.signIn.social({ provider: "google", callbackURL: next, errorCallbackURL: `/login?google=1&next=${encodeURIComponent(next)}` });
      if (r.error) { setError(failed); setBusy(false); }
    } catch { setError(failed); setBusy(false); }
  };
  return (
    <div>
      <button type="button" className="btn btn-line w-full !bg-white" disabled={busy} onClick={go}>
        <svg viewBox="0 0 48 48" className="size-5" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z" /><path fill="#4285F4" d="M47 24.500c0-1.600-.2-3.100-.4-4.500H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.500z" /><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200z" /><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z" /></svg>
        {busy ? "Opening Google" : "Continue with Google"}
      </button>
      {error && <p role="alert" className="mt-2 rounded-xl bg-[#fbe6e4] px-4 py-3 text-[15px] text-danger">{error}</p>}
    </div>
  );
}
