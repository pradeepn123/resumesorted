"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** Carries the job over to the AI draft page. */
export function startDraft(job: string) { if (job.trim()) sessionStorage.setItem("resumesorted-about", `The job I want: ${job.trim()}\n\n${sessionStorage.getItem("resumesorted-about") ?? ""}`); }
/** Starts the AI draft with the job already filled in. */
export function JobStart() {
  const router = useRouter(), [job, setJob] = useState("");
  return (
    <form className="card grid items-center gap-5 bg-lilac p-[clamp(22px,2.6vw,36px)] lg:grid-cols-[1fr_1.1fr]" onSubmit={(e) => { e.preventDefault(); startDraft(job); router.push("/create/ai"); }}>
      <label htmlFor="foot-job"><span className="font-head block text-[clamp(24px,2.2vw,32px)] font-semibold leading-tight tracking-[-.02em]">Which job are you going for?</span><span className="mt-1 block">Name it and start your first draft with AI.</span></label>
      <div className="flex flex-wrap gap-2 sm:flex-nowrap"><input id="foot-job" className="min-h-[58px] w-full min-w-0 rounded-full border-0 bg-white px-6 text-[17px] placeholder:text-soft" placeholder="Sales manager" maxLength={80} value={job} onChange={(e) => setJob(e.target.value)} /><button className="btn btn-main btn-lg go w-full !justify-between sm:w-auto">Start</button></div>
    </form>
  );
}
