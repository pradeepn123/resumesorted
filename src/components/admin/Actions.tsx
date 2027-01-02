"use client";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { PLANS, type PlanId } from "@/lib/plans";

function useChange() {
  const router = useRouter(), [busy, setBusy] = useState(false), [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const send = async (body: object) => {
    setBusy(true); setSaid(null);
    try {
      const r = await fetch("/api/admin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({}));
      setSaid({ ok: r.ok, text: r.ok ? j.message : r.status === 404 && j.error === "Not found." ? "You are logged out. Log in with Google again." : j.error ?? "That did not work. Try again." });
      if (r.ok) router.refresh();
      return r.ok;
    } catch { setSaid({ ok: false, text: "No connection. Press the button again: it will not be given twice." }); return false; }
    finally { setBusy(false); }
  };
  return { busy, said, setSaid, send };
}
const Said = ({ said }: { said: { ok: boolean; text: string } | null }) => said && <p role={said.ok ? "status" : "alert"} className={`mt-3 rounded-xl px-4 py-3 text-[15px] ${said.ok ? "bg-mint" : "bg-[#fbe6e4] text-danger"}`}>{said.text}</p>;

/** Asks once more before anything is given. */
function Give({ ask, ready = true, body, children }: { ask: string; ready?: boolean; body: (key: string) => object; children: ReactNode }) {
  const { busy, said, setSaid, send } = useChange(), [sure, setSure] = useState(false), [key, setKey] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); setSaid(null); setKey(crypto.randomUUID()); setSure(true); }}>
      <fieldset disabled={sure || busy} className="space-y-3">{children}</fieldset>
      {sure ? <div className="mt-4 rounded-xl bg-sand px-4 py-3"><p className="font-semibold">{ask}</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" className="btn btn-main btn-sm" disabled={busy} onClick={async () => { if (await send(body(key))) setSure(false); }}>{busy ? "Saving" : "Yes, give it"}</button><button type="button" className="btn btn-line btn-sm" disabled={busy} onClick={() => setSure(false)}>Cancel</button></div></div>
        : <button className="btn btn-main btn-sm mt-4" disabled={!ready}>Continue</button>}
      <Said said={said} />
    </form>
  );
}
const Why = ({ id, value, set }: { id: string; value: string; set: (v: string) => void }) => <div><label className="label" htmlFor={id}>Reason (optional, for your own records)</label><input id={id} className="field" maxLength={200} value={value} onChange={(e) => set(e.target.value)} /></div>;

export function GiveAi({ userId, name }: { userId: string; name: string }) {
  const [amount, setAmount] = useState("10"), [why, setWhy] = useState(""), n = Number(amount), ok = Number.isInteger(n) && n >= 1 && n <= 100;
  return (
    <Give ask={`Give ${n} AI ${n === 1 ? "request" : "requests"} to ${name}?`} ready={ok} body={(key) => ({ do: "ai", key, userId, amount: n, why })}>
      <div><label className="label" htmlFor="ai-n">How many AI requests (1 to 100)</label><input id="ai-n" className="field" type="number" min={1} max={100} step={1} required value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
      <Why id="ai-why" value={why} set={setWhy} />
    </Give>
  );
}
export function GivePlan({ userId, name, resumes }: { userId: string; name: string; resumes: { id: string; label: string }[] }) {
  const [plan, setPlan] = useState<PlanId>("pass"), [resumeId, setResume] = useState(resumes[0]?.id ?? ""), [why, setWhy] = useState(""), p = PLANS[plan];
  return (
    <Give ask={`Give ${name} the plan "${p.name}" for ${p.days} days, without payment?`} ready={plan === "pass" || Boolean(resumeId)} body={(key) => ({ do: "plan", key, userId, plan, ...(plan === "single" ? { resumeId } : {}), why })}>
      <div><label className="label" htmlFor="plan">Plan</label><select id="plan" className="field" value={plan} onChange={(e) => setPlan(e.target.value as PlanId)}>{(["pass", "single"] as const).map((id) => <option key={id} value={id}>{PLANS[id].name}, {PLANS[id].days} days, {PLANS[id].ai} AI requests</option>)}</select></div>
      {plan === "single" && (resumes.length ? <div><label className="label" htmlFor="plan-resume">For which resume</label><select id="plan-resume" className="field" value={resumeId} onChange={(e) => setResume(e.target.value)}>{resumes.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select></div> : <p className="text-soft">This customer has no saved resume yet, so this plan cannot be given.</p>)}
      <Why id="plan-why" value={why} set={setWhy} />
    </Give>
  );
}
export function CheckOrder({ orderId }: { orderId: string }) {
  const { busy, said, send } = useChange();
  return <div><button className="btn btn-line btn-sm" disabled={busy} onClick={() => send({ do: "check", orderId })}>{busy ? "Checking" : "Check with Razorpay"}</button><Said said={said} /></div>;
}
