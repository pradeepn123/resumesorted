"use client";
import { useCallback, useEffect, useState } from "react";
import { count } from "@/lib/count";
import { designFor } from "@/lib/templates";
import type { Design } from "@/lib/types";
import { PLANS, type PlanId } from "@/lib/plans";
import { SITE } from "@/lib/site";
import { push } from "@/lib/sync";

type Checkout = new (o: Record<string, unknown>) => { open(): void; on(e: string, f: () => void): void };
const loadCheckout = () => new Promise<Checkout>((ok, no) => {
  const w = window as unknown as { Razorpay?: Checkout };
  if (w.Razorpay) { ok(w.Razorpay); return; }
  const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = () => (w.Razorpay ? ok(w.Razorpay) : no(new Error("load"))); s.onerror = () => { s.remove(); no(new Error("The payment window could not open. Check your connection and try again. Nothing was charged.")); };
  document.head.append(s);
});
export class ApiError extends Error { constructor(message: string, public status: number) { super(message); } }
/** `failed` is what to say when the server gives no reason of its own. */
async function api<T>(path: string, body: unknown, failed: string): Promise<T> {
  const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(j.error || failed, r.status);
  return j as T;
}
export interface Status { /** The templates this resume can be downloaded in, and until when. */ templates: Record<string, number>; /** The plan has room for one more. */ more: boolean; name: string | null; ended: boolean; covered: Record<string, number>; pass: { left: number; until: number } | null; points: number; practice: boolean; /** The server could not be asked, so the rest may be out of date. */ failed?: boolean }
export const day = (t: number) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "long" });
/** Another template for the same resume. The photo setting stays; places dragged by hand belong to the old one. */
export const inTemplate = (id: string, now: Design): Partial<Design> => ({ ...designFor(id), photo: now.photo, photoAt: undefined, textAt: undefined });
const has = (s: Status, template: string) => Object.hasOwn(s.templates, template);
const LOCKED: Status = { templates: {}, more: false, name: null, ended: false, covered: {}, pass: null, points: 0, practice: false };
/** Whether this account may download this resume in this template. `unlocked` is null while finding out. `open`: already counted, so downloading again uses nothing.
 *  `only`: the templates it must stay in, because the plan is used up. Null when any can be chosen. */
export function useUnlocked(resumeId: string, template: string, userId?: string) {
  const [s, setS] = useState<Status & { known: boolean }>({ ...LOCKED, known: false });
  const check = useCallback(async () => {
    if (!userId) { setS({ ...LOCKED, known: true }); return null; }
    const r: Status | null = await fetch(`/api/pay/status?resume=${resumeId}`).then((x) => (x.ok ? x.json() : x.status === 401 ? LOCKED : null)).catch(() => null);
    // Never shown as unpaid when we simply do not know.
    setS((old) => (r ? { ...r, known: true } : { ...old, failed: true }));
    return r;
  }, [resumeId, userId]);
  useEffect(() => {
    void check();
    // A plan can end while the page is open.
    const back = () => { if (document.visibilityState === "visible") void check(); };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [check]);
  /** Asks the server before every download. The first one counts the template towards the plan and fixes the name. */
  const take = useCallback(async (name: string) => {
    let now: Status | null = null;
    try { await api("/api/pay/download", { resumeId, template, name }, "Your download could not be started. Try again in a minute."); } finally { now = await check(); }
    if (!now || !has(now, template)) throw new ApiError("Your download could not be started. Try again in a minute.", 500);
  }, [resumeId, template, check]);
  const open = has(s, template), used = Object.keys(s.templates);
  return { ...s, open, unlocked: s.known ? open || s.more : null, until: s.templates[template] ?? null, only: used.length && !s.more ? used : null, check, take };
}
/** Takes the payment. `onPaid` runs once the server has confirmed it. */
export function usePay({ resumeId, template, onPaid, check }: { resumeId: string; template: string; onPaid: () => Promise<unknown>; check: () => Promise<Status | null> }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const pay = async (plan: PlanId, usePoints: boolean) => {
    setBusy(true); setError(""); count("pay");
    try {
      await push();
      const o = await api<{ orderId: string; amount: number; key: string; practice: boolean; name: string; email: string }>("/api/pay/order", { plan, resumeId, template, usePoints }, "The payment could not be started. Nothing was charged. Try again in a minute.");
      if (o.practice) { await api("/api/pay/verify", { orderId: o.orderId }, "The practice payment could not be saved. Try again."); await onPaid(); setBusy(false); return; }
      const Razorpay = await loadCheckout();
      const window_ = new Razorpay({
        key: o.key, amount: o.amount, currency: "INR", order_id: o.orderId, name: SITE.name, description: PLANS[plan].name,
        prefill: { name: o.name, email: o.email }, theme: { color: "#0c1230" }, modal: { ondismiss: () => { setBusy(false); setError((e) => e || "The payment was not finished, so nothing is unlocked yet. Try again when you are ready. If money left your account, wait a minute and reload this page."); void check(); } },
        handler: async (r: { razorpay_payment_id: string; razorpay_signature: string }) => {
          try { await api("/api/pay/verify", { orderId: o.orderId, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }, ""); await onPaid(); }
          catch { setError(`Your payment went through but is not confirmed here yet. Reload in a minute. If it stays locked, write to ${SITE.email} with payment ID ${r.razorpay_payment_id}.`); }
          setBusy(false);
        },
      });
      window_.on("payment.failed", () => setError("The payment did not go through. Try again, or use another card or UPI app. If money left your account, your bank returns it."));
      window_.open();
    } catch (e) {
      // Already paid for, perhaps in another tab: show the download instead.
      if (e instanceof ApiError && e.status === 409) { const now = await check(); if (now && (has(now, template) || now.more)) { setBusy(false); return; } }
      setError(e instanceof TypeError ? "The site could not be reached. Nothing was charged." : (e as Error).message); setBusy(false);
    }
  };
  return { pay, busy, error };
}
