"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { lasts, PLANS, type PlanId } from "@/lib/plans";
import { priceWith, REWARDS, rupees } from "@/lib/rewards";
import { SITE } from "@/lib/site";
import { useResumes } from "@/lib/store";
import { push } from "@/lib/sync";
import type { Resume } from "@/lib/types";
import { ResumeThumb } from "@/components/resume/ResumePages";

type Checkout = new (o: Record<string, unknown>) => { open(): void; on(e: string, f: () => void): void };
const loadCheckout = () => new Promise<Checkout>((ok, no) => {
  const w = window as unknown as { Razorpay?: Checkout };
  if (w.Razorpay) { ok(w.Razorpay); return; }
  const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = () => (w.Razorpay ? ok(w.Razorpay) : no(new Error("load"))); s.onerror = () => { s.remove(); no(new Error("The payment window could not open. Check your connection and try again. Nothing was charged.")); };
  document.head.append(s);
});
async function api<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Something went wrong. Try again.");
  return j as T;
}
export interface Status { unlocked: boolean | null; open: boolean; until: number | null; ended: boolean; locked: boolean; covered: Record<string, number>; pass: { left: number; until: number } | null; points: number; practice: boolean }
export const day = (t: number) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "long" });
const LOCKED: Status = { unlocked: false, open: false, until: null, ended: false, locked: false, covered: {}, pass: null, points: 0, practice: false };
/** Whether this account may download this resume. `unlocked` is null while finding out. */
export function useUnlocked(resumeId: string, userId?: string) {
  const [s, setS] = useState<Status>({ ...LOCKED, unlocked: null });
  const check = useCallback(async () => {
    if (!userId) { setS(LOCKED); return; }
    const r = await fetch(`/api/pay/status?resume=${resumeId}`).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    setS(r ?? LOCKED);
  }, [resumeId, userId]);
  useEffect(() => {
    void check();
    // A plan can end while the page is open.
    const back = () => { if (document.visibilityState === "visible") void check(); };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [check]);
  /** Asks the server before every download. Counts the resume towards the pass the first time. */
  const take = useCallback(async () => { try { await api("/api/pay/download", { resumeId }); } finally { await check(); } }, [resumeId, check]);
  return { ...s, check, take };
}
/** Shown in place of the editor while a one-resume plan is running for another resume. */
export function Locked({ resume, status, onPaid }: { resume: Resume; status: Status; onPaid: () => Promise<void> }) {
  const names = useResumes((s) => s.resumes), ids = Object.keys(status.covered), until = Math.max(...Object.values(status.covered)), main = ids.find((x) => names[x]);
  return (
    <main className="min-h-dvh bg-cream px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-[960px]">
        <Link className="font-semibold underline" href="/dashboard">My resumes</Link>
        <div className="mt-6 grid items-start gap-8 md:grid-cols-[1fr_380px] md:gap-12">
          <div>
            <h1 className="display text-[clamp(32px,4.4vw,52px)]">This resume is locked for now</h1>
            <p className="mt-4 max-w-[32em] text-lg leading-relaxed text-soft">Your {PLANS.single.name.toLowerCase()} plan covers {ids.length === 1 && main ? <b className="text-ink">{names[main].name}</b> : ids.length === 1 ? "one other resume" : `${ids.length} other resumes`} until {day(until)}. To edit or download this one before then, choose a plan. Nothing in it is lost.</p>
            {main && <Link className="btn btn-line mt-6" href={`/builder/${main}`}>Open the resume you paid for</Link>}
            <div className="paper mt-8 max-w-[360px] overflow-hidden rounded-xl max-md:hidden"><ResumeThumb resume={resume} /></div>
          </div>
          <div className="paper card overflow-hidden"><Unlock resumeId={resume.id} loggedIn status={status} onPaid={onPaid} /></div>
        </div>
      </div>
    </main>
  );
}
export function Unlock({ resumeId, loggedIn, status, onPaid }: { resumeId: string; loggedIn: boolean; status: Status; onPaid: () => Promise<void> }) {
  const [plan, setPlan] = useState<PlanId>("single"), [save, setSave] = useState(true), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const { practice, points, pass, ended, locked } = status, cost = (k: PlanId) => priceWith(k, save ? points : 0);
  const pay = async () => {
    setBusy(true); setError("");
    try {
      await push();
      const o = await api<{ orderId: string; amount: number; key: string; practice: boolean; name: string; email: string }>("/api/pay/order", { plan, resumeId, usePoints: save });
      if (o.practice) { await api("/api/pay/verify", { orderId: o.orderId }); await onPaid(); setBusy(false); return; }
      const Razorpay = await loadCheckout();
      new Razorpay({
        key: o.key, amount: o.amount, currency: "INR", order_id: o.orderId, name: SITE.name, description: PLANS[plan].name,
        prefill: { name: o.name, email: o.email }, theme: { color: "#0c1230" }, modal: { ondismiss: () => setBusy(false) },
        handler: async (r: { razorpay_payment_id: string; razorpay_signature: string }) => {
          try { await api("/api/pay/verify", { orderId: o.orderId, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }); await onPaid(); }
          catch { setError(`Your payment went through but is not confirmed here yet. Reload in a minute. If it stays locked, write to ${SITE.email} with payment ID ${r.razorpay_payment_id}.`); }
          setBusy(false);
        },
      }).open();
    } catch (e) { setError(e instanceof TypeError ? "The site could not be reached. Nothing was charged." : (e as Error).message); setBusy(false); }
  };
  return (
    <div className="p-5">
      <b className="text-lg">{locked ? "Choose a plan for this resume" : "Download your resume"}</b>
      <p className="mb-3 text-[15px] text-soft">Pay once. It never renews.</p>
      {ended && <p className="mb-3 rounded-xl bg-peach/60 px-3 py-2 text-[15px]">Your {lasts("single")} to download this resume is over. The resume is still here and you can keep editing it. Pay again to download it.</p>}
      {pass?.left === 0 && <p className="mb-3 rounded-xl bg-peach/60 px-3 py-2 text-[15px]">You have downloaded all {PLANS.pass.resumes} resumes your plan covers. Those stay free to download again until {day(pass.until)}.</p>}
      <div className="space-y-2" role="radiogroup" aria-label="Plan">
        {(Object.keys(PLANS) as PlanId[]).map((k) => (
          <label key={k} className={`flex cursor-pointer gap-3 rounded-xl border-2 p-3 ${plan === k ? "border-brand bg-wash" : "border-line"}`}>
            <input type="radio" name="plan" className="mt-1 size-4 flex-none accent-ink" checked={plan === k} onChange={() => setPlan(k)} />
            <span className="flex-1"><span className="flex justify-between gap-2 font-bold"><span>{PLANS[k].name}</span><span className="whitespace-nowrap">{cost(k).used > 0 && <s className="mr-1.5 font-normal text-soft">₹{PLANS[k].price}</s>}{rupees(cost(k).paise)}</span></span><span className="block text-sm leading-snug text-soft">{PLANS[k].note}</span></span>
          </label>
        ))}
      </div>
      {points > 0 && <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl bg-lime/60 px-3 py-2.5 text-[15px]"><input type="checkbox" className="size-4 flex-none accent-ink" checked={save} onChange={(e) => setSave(e.target.checked)} /><span>Use {priceWith(plan, points).used} of your {points} points: <b>{priceWith(plan, points).used}% off</b></span></label>}
      {error && <p role="alert" className="mt-3 rounded-lg bg-[#fbe6e4] px-3 py-2 text-[15px] text-danger">{error}</p>}
      {loggedIn ? <><button className="btn btn-main mt-4 w-full" disabled={busy} onClick={pay}>{busy ? "One moment" : `Pay ${rupees(cost(plan).paise)}${locked ? "" : " and download"}`}</button><p className="mt-2 text-center text-sm text-soft">{practice ? "Practice mode on this computer: no money is taken." : "UPI, cards and net banking through Razorpay"}</p></>
        : <><Link className="btn btn-main mt-4 w-full" href={`/signup?next=/builder/${resumeId}`}>Create a free account to continue</Link><p className="mt-3 text-center text-[15px]">Have one? <Link className="font-semibold underline" href={`/login?next=/builder/${resumeId}`}>Log in</Link></p></>}
      <p className="mt-3 border-t border-line pt-3 text-center text-[15px]"><Link className="font-semibold underline" href="/invite">Invite a friend</Link> and get {REWARDS.perFriend}% off</p>
    </div>
  );
}
