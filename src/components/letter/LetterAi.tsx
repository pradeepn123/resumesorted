"use client";
import { LoaderCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { askAi, forAi, useJobAd } from "@/components/builder/AiHelp";
import { useSession } from "@/lib/auth-client";
import type { Letter, ResumeData } from "@/lib/types";

/** Writes the letter from the resume, the job ad and anything the person adds. The result goes straight in, and Undo brings the old text back. */
export function LetterAi({ id, data, letter, example, set }: { id: string; data: ResumeData; letter: Letter; example: boolean; set: (body: string) => void }) {
  const { data: session } = useSession(), { ad } = useJobAd(), [ask, setAsk] = useState(""), [busy, setBusy] = useState(""), [error, setError] = useState(""), [left, setLeft] = useState<number | null>(null), [done, setDone] = useState(false);
  const mine = letter.body.trim() && !example, next = encodeURIComponent(`/letter/${id}`);
  const go = async (mode: "new" | "improve") => {
    const resume = forAi(data);
    if (!resume.trim() && !ask.trim()) { setError("Add your work or studies to the resume first, or tell the AI about yourself in the box above."); return; }
    setBusy(mode); setError(""); setDone(false);
    try {
      const r = await askAi<{ body: string }>({ task: "letter", mode, role: letter.job, company: letter.company, ask, text: mode === "improve" ? letter.body.slice(0, 6000) : "", resume, jobAd: ad.slice(0, 8000) });
      set(r.body); setLeft(r.left); setDone(true);
    } catch (e) { setError((e as Error).message); }
    setBusy("");
  };
  return (
    <section className="rounded-3xl bg-lime/50 p-5">
      <h2 className="font-head flex items-center gap-2 text-xl font-semibold tracking-[-.02em]"><Sparkles className="size-5" aria-hidden />Write it with AI</h2>
      {session ? <div className="mt-3 space-y-3">
        <div><label className="label" htmlFor="letter-ad">Paste the job advert (best results)</label><textarea id="letter-ad" className="field" rows={3} maxLength={8000} value={ad} onChange={(e) => useJobAd.setState({ ad: e.target.value })} /></div>
        <div><label className="label" htmlFor="letter-ask">Anything to mention? (optional)</label><textarea id="letter-ask" className="field" rows={2} maxLength={600} value={ask} placeholder="I use their app every day, and I can join in one month" onChange={(e) => setAsk(e.target.value)} /></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-main btn-sm" disabled={Boolean(busy)} onClick={() => go("new")}>{busy === "new" && <LoaderCircle className="size-4 animate-spin" />}{mine ? "Write a new one" : "Write my letter"}</button>
          {mine && <button type="button" className="btn btn-line btn-sm" disabled={Boolean(busy)} onClick={() => go("improve")}>{busy === "improve" && <LoaderCircle className="size-4 animate-spin" />}Improve my text</button>}
        </div>
        <div aria-live="polite">
          {busy && <p className="text-[15px]">Writing. This can take up to 20 seconds.</p>}
          {error && <p role="alert" className="rounded-xl bg-[#fbe6e4] px-3.5 py-2.5 text-[15px] text-danger">{error}</p>}
          {done && !busy && <p className="rounded-xl bg-white px-3.5 py-2.5 text-[15px]"><b>Your letter is below.</b> Check that every line is true and fill in any [blanks]. Undo brings the old text back.</p>}
        </div>
        <p className="text-sm text-soft">{left !== null ? `${left} AI ${left === 1 ? "request" : "requests"} left. ` : "Uses 1 AI request. "}Your resume text is sent to the AI, without your contact details.</p>
      </div> : <p className="mt-2 text-[15px]"><Link className="font-semibold underline" href={`/signup?next=${next}`}>Create a free account</Link> or <Link className="font-semibold underline" href={`/login?next=${next}`}>log in</Link> to let the AI write it from your resume. Your work comes with you.</p>}
    </section>
  );
}
