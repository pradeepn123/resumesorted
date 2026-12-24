"use client";
import { ArrowRight, LoaderCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { askAi, forAi, useJobAd } from "@/components/builder/AiHelp";
import type { Issue } from "@/lib/ai";
import { useSession } from "@/lib/auth-client";
import { fixText } from "@/lib/check";
import type { ResumeData } from "@/lib/types";

const KIND: Record<Issue["kind"], string> = { spelling: "Spelling", grammar: "Grammar", unclear: "Hard to follow", weak: "Could be stronger" };
/** Reads the whole resume with AI and offers each correction as one click. */
export function Proofread({ data, apply, back }: { data: ResumeData; apply: (fn: (d: ResumeData) => ResumeData) => void; back: string }) {
  const { data: session } = useSession(), ad = useJobAd((s) => s.ad);
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [res, setRes] = useState<{ issues: Issue[]; cut: boolean; left: number | null } | null>(null), [used, setUsed] = useState(0);
  const text = forAi(data);
  const go = async () => {
    setBusy(true); setError("");
    try { setRes(await askAi<{ issues: Issue[]; cut: boolean }>({ task: "review", resume: text, jobAd: ad.slice(0, 8000) })); setUsed(0); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };
  const changes = (x: Issue, d = data) => JSON.stringify(fixText(d, x.quote, x.fix)) !== JSON.stringify(d);
  // Using one fix can settle another about the same line.
  const use = (x: Issue) => { const next = fixText(data, x.quote, x.fix); apply((d) => fixText(d, x.quote, x.fix)); setUsed(used + 1); setRes((r) => r && { ...r, issues: r.issues.filter((i) => i !== x && (changes(i, next) || !changes(i))) }); };
  const drop = (x: Issue) => setRes((r) => r && { ...r, issues: r.issues.filter((i) => i !== x) });
  return (
    <section className="card bg-lime/50 p-5" aria-labelledby="proof">
      <h2 id="proof" className="font-head flex items-center gap-2 text-xl font-semibold tracking-[-.02em]"><Sparkles className="size-5" aria-hidden />AI proofread</h2>
      <p className="mt-1">Reads every line for mistakes the checklist cannot see, such as grammar and unclear wording.</p>
      {!session ? <p className="mt-3"><Link className="font-semibold underline" href={`/signup?next=${encodeURIComponent(back)}`}>Create a free account</Link> or <Link className="font-semibold underline" href={`/login?next=${encodeURIComponent(back)}`}>log in</Link> to use it. This page will be here when you return.</p>
        : text.length < 40 ? <p className="mt-3 font-semibold">Add some of your own text first.</p>
        : <button type="button" className="btn btn-main btn-sm mt-3" disabled={busy} onClick={go}>{busy && <LoaderCircle className="size-4 animate-spin" aria-hidden />}{busy ? "Reading" : res ? "Read it again" : "Proofread my resume"}</button>}
      <div aria-live="polite" className="space-y-2.5">
        {busy && <p className="mt-3 text-[15px]">This can take up to 30 seconds.</p>}
        {error && <p role="alert" className="mt-3 rounded-xl bg-[#fbe6e4] px-3 py-2 text-danger">{error}</p>}
        {res && !busy && (res.issues.length ? <ul className="mt-4 space-y-2.5">{res.issues.map((x) => {
          const can = changes(x);
          return (
            <li key={x.quote} className="rounded-2xl bg-white px-4 py-3.5">
              <p className="text-[15px] font-semibold">{KIND[x.kind]}</p><p className="text-soft">{x.problem}</p>
              <p className="mt-2 break-words text-[15px] leading-snug text-soft line-through decoration-danger/60">{x.quote}</p>
              <p className="mt-1.5 flex gap-1.5 break-words leading-snug"><ArrowRight className="mt-0.5 size-4 flex-none" aria-label="Change to" /><span className="min-w-0">{x.fix}</span></p>
              <div className="mt-2.5 flex gap-2">
                {can && <button type="button" className="btn btn-lime btn-sm" onClick={() => use(x)}>Use this</button>}
                <button type="button" className="btn btn-sm btn-line" onClick={() => drop(x)}>{can ? "Keep mine" : "Dismiss"}</button>
              </div>
            </li>
          );
        })}</ul> : <p className="mt-3 font-semibold">{used ? "That was the last one." : "Nothing left to correct."}</p>)}
        {res && <p className="text-sm">{res.cut ? "Your resume is long, so only the first part was read. " : ""}AI can be wrong or miss things: use a change only if it is true, and fill in any [blanks]. {res.left !== null && `${res.left} AI ${res.left === 1 ? "request" : "requests"} left.`}</p>}
        {session && !res && <p className="text-sm">Uses 1 AI request. Your resume text is sent to the AI, without your contact details.</p>}
      </div>
    </section>
  );
}
