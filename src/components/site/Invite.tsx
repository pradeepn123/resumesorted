"use client";
import { day } from "@/components/builder/Unlock";
import type { Plan } from "./plan";
import { Check, Copy, Mail, Share2, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { inviteLink, priceWith, REWARDS, type Wallet } from "@/lib/rewards";
import { SITE } from "@/lib/site";

/** `undefined` while loading, `null` when it could not be loaded. */
export function useWallet() {
  const { data, isPending } = useSession(), id = data?.user.id, [w, setW] = useState<Wallet | null | undefined>(undefined);
  const load = useCallback(async () => { setW(undefined); setW(await fetch("/api/rewards").then((r) => (r.ok ? r.json() : null)).catch(() => null)); }, []);
  useEffect(() => { if (id) void load(); }, [id, load]);
  return { wallet: w, load, isPending, loggedIn: Boolean(id) };
}
const pts = (n: number) => `${n} ${n === 1 ? "point" : "points"}`;

export function ShareLink({ code }: { code: string }) {
  const [copied, setCopied] = useState(false), [more, setMore] = useState(false), [origin, setOrigin] = useState("");
  useEffect(() => { setOrigin(window.location.origin); setMore(typeof navigator.share === "function"); }, []);
  const url = inviteLink(origin, code), text = `I made my resume with ${SITE.name}. Join with my link and we each get ${REWARDS.welcome}% off a download:`;
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { document.querySelector<HTMLInputElement>("#invite-link")?.select(); } };
  return (
    <div>
      <label className="label" htmlFor="invite-link">Your invite link</label>
      <div className="flex flex-wrap gap-2 sm:flex-nowrap"><input id="invite-link" readOnly value={url} onFocus={(e) => e.target.select()} className="field min-w-0 !rounded-full !px-5" /><button className="btn btn-main w-full flex-none sm:w-auto" onClick={copy}>{copied ? <Check className="size-[18px]" /> : <Copy className="size-[18px]" />}<span aria-live="polite">{copied ? "Copied" : "Copy link"}</span></button></div>
      <div className="mt-3 flex flex-wrap gap-2">
        <a className="btn btn-line btn-sm" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}>WhatsApp</a>
        <a className="btn btn-line btn-sm" target="_blank" rel="noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>LinkedIn</a>
        <a className="btn btn-line btn-sm" href={`mailto:?subject=${encodeURIComponent(`Make your resume with ${SITE.name}`)}&body=${encodeURIComponent(`${text}\n${url}`)}`}><Mail className="size-4" />Email</a>
        {more && <button className="btn btn-line btn-sm" onClick={() => void navigator.share({ title: SITE.name, text, url }).catch(() => {})}><Share2 className="size-4" />More</button>}
      </div>
    </div>
  );
}

const STEPS = [
  ["Send your link", "On WhatsApp, by email, or anywhere you can paste it."],
  ["Your friend joins", "They open the link and create a free account."],
  ["You both save", `You get ${pts(REWARDS.perFriend)} and they get ${REWARDS.welcome}. Each point is 1% off a payment.`],
];
export function InvitePage() {
  const { wallet: w, load, isPending, loggedIn } = useWallet();
  return (
    <div className="wrap min-h-[50vh] py-12">
      {loggedIn && w ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
          <section className="card bg-lime p-8"><h2 className="font-head text-xl font-semibold">Your points</h2><p className="display my-3 text-8xl tabular-nums">{w.points}</p><p className="text-lg">{w.points ? `${priceWith("single", w.points).used}% off your next payment` : "Invite a friend to earn your first points"}</p></section>
          <section className="card bg-white p-8"><ShareLink code={w.code} />
            <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-line pt-5">{[["Friends joined", w.friends], ["Points earned", w.earned], ["Points used", w.spent]].map(([k, v]) => <div key={k}><dt className="text-[15px] text-soft">{k}</dt><dd className="font-head text-2xl font-semibold tabular-nums">{v}</dd></div>)}</dl>
            {w.waiting > 0 && <p className="mt-4 rounded-2xl bg-peach/60 px-4 py-3">{w.waiting === 1 ? "1 friend still has" : `${w.waiting} friends still have`} to confirm their email. The points come after that.</p>}
          </section>
        </div>
      ) : loggedIn && w === null ? <div className="card bg-white p-8" role="alert"><p className="text-xl font-semibold">Your points could not be loaded</p><button className="btn btn-main mt-4" onClick={load}>Try again</button></div>
        : isPending || loggedIn ? <div className="card h-[280px] bg-white/60" aria-busy="true" />
        : <div className="card flex flex-wrap items-center justify-between gap-5 bg-lime p-8"><p className="font-head text-2xl font-semibold">Log in to get your invite link</p><div className="flex flex-wrap gap-2"><Link className="btn btn-main" href="/signup?next=/invite">Create a free account</Link><Link className="btn btn-line" href="/login?next=/invite">Log in</Link></div></div>}
      <h2 className="display mb-6 mt-16 text-4xl">How it works</h2>
      <ol className="grid gap-4 md:grid-cols-3">{STEPS.map(([t, d], i) => <li key={t} className="card bg-white p-7"><span className="grid size-10 place-items-center rounded-full bg-lilac font-semibold">{i + 1}</span><h3 className="font-head mt-5 text-xl font-semibold">{t}</h3><p className="mt-1 text-soft">{d}</p></li>)}</ol>
      <ul className="mt-8 max-w-[44em] list-disc space-y-1.5 pl-5 text-soft">
        <li>Up to {REWARDS.maxOff}% off one payment. Points left over stay in your account.</li>
        <li>Points come when a friend joins, not when you send the link.</li>
        <li>Only new accounts count, once each. Points cannot be swapped for money.</li>
        <li>If a friend deletes their account, the points from it go too.</li>
      </ul>
    </div>
  );
}

/** On My resumes: points, and what is left of the pass. */
export function RewardStrip({ s }: { s: Plan | null }) {
  if (!s) return null;
  const one = !s.pass && Object.keys(s.covered);
  return (
    <div className="mb-10 grid gap-4 md:auto-cols-fr md:grid-flow-col">
      {one && one.length > 0 && <div className="card bg-lime px-6 py-5"><b className="font-head text-xl font-semibold">{one.length === 1 ? "1 resume" : `${one.length} resumes`} on your plan</b><p>Edit and download {one.length === 1 ? "it" : "them"} until {day(Math.max(...Object.values(s.covered)))}. Your other resumes are locked until then.</p></div>}
      {s.pass && <div className="card bg-lime px-6 py-5"><b className="font-head text-xl font-semibold">{s.pass.left} resume {s.pass.left === 1 ? "download" : "downloads"} left</b><p>Until {new Date(s.pass.until).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}. Edit all your resumes. Downloading the same one again is free.</p></div>}
      <div className="card flex flex-wrap items-center justify-between gap-4 bg-lilac px-6 py-5"><div><b className="font-head text-xl font-semibold">{s.points ? `You have ${pts(s.points)}` : "Invite friends, pay less"}</b><p>{pts(REWARDS.perFriend)} for each friend who joins. 1 point is 1% off.</p></div><Link className="btn btn-main btn-sm" href="/invite">Invite friends</Link></div>
    </div>
  );
}

/** Notices an invite link on any page and tells the visitor what it gives them. */
export function InviteCatcher() {
  const { data, isPending } = useSession(), [on, setOn] = useState(false);
  useEffect(() => {
    if (isPending || data) return;
    const code = new URLSearchParams(window.location.search).get("ref");
    if (code) void fetch("/api/invite", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) }).then((r) => setOn(r.ok)).catch(() => {});
  }, [data, isPending]);
  if (!on || data) return null;
  return <div role="status" className="paper fixed inset-x-3 bottom-[88px] z-[60] mx-auto flex max-w-[520px] items-center gap-2 rounded-3xl bg-ink p-4 pl-5 text-white sm:bottom-6"><p className="min-w-0 flex-1"><b className="block">A friend invited you</b>Create a free account and get {REWARDS.welcome}% off a download.</p><Link className="btn btn-lime btn-sm" href="/signup" onClick={() => setOn(false)}>Join</Link><button className="grid size-10 flex-none place-items-center rounded-full hover:bg-white/15" aria-label="Close" onClick={() => setOn(false)}><X className="size-5" /></button></div>;
}
