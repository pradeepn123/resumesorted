"use client";
import { useDeferredValue, useMemo } from "react";
import { useJobAd } from "@/components/builder/AiHelp";
import { matchJob } from "@/lib/check";
import type { ResumeData } from "@/lib/types";

export function JobMatch({ data }: { data: ResumeData }) {
  const ad = useJobAd((s) => s.ad), later = useDeferredValue(ad);
  const match = useMemo(() => (later.trim().length > 40 ? matchJob(data, later) : null), [data, later]);
  const words = (l: string[], cls: string) => <div className="mt-1.5 flex flex-wrap gap-1.5">{l.map((w) => <span key={w} className={`rounded px-2 py-0.5 text-[15px] ${cls}`}>{w}</span>)}</div>;
  return (
    <section>
      <label htmlFor="job-ad" className="font-head text-xl font-semibold tracking-[-.02em]">Compare with a job ad</label>
      <p className="mb-2 text-soft">Paste the description to see which of its words your resume uses. The AI will match its suggestions to it too.</p>
      <textarea id="job-ad" className="field" rows={6} maxLength={20000} value={ad} onChange={(e) => useJobAd.setState({ ad: e.target.value })} />
      {match && match.found.length + match.missing.length > 0 && (
        <div className="mt-4 space-y-4" aria-live="polite">
          <p><b className="text-2xl">{match.found.length} of {match.found.length + match.missing.length}</b> frequent words appear in your resume.</p>
          {match.missing.length > 0 && <div><h3 className="font-semibold">Not in your resume</h3>{words(match.missing, "bg-[#fbe6e4]")}<p className="mt-1.5 text-[15px] text-soft">Add only the ones that are true for you.</p></div>}
          {match.found.length > 0 && <div><h3 className="font-semibold">In your resume</h3>{words(match.found, "bg-[#ddf1e7]")}</div>}
        </div>
      )}
    </section>
  );
}
