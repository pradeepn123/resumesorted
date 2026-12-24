"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { SAMPLE_DATA, SAMPLE_NAMES, type Who } from "@/lib/sample";
import { designFor } from "@/lib/templates";
import { startDraft } from "./FootParts";
import { Title } from "./Seen";

const LOOK: Record<Who, string> = { teacher: "metro", nurse: "harbour", sales: "horizon", accountant: "summit", student: "orbit", developer: "signal", analyst: "pulse" };
/** Which example comes closest to the job being typed. */
const NEAR: [Who, RegExp][] = [["teacher", /teach|tutor|lectur|professor|school/i], ["nurse", /nurs|health|care|doctor|medic|pharm/i], ["accountant", /account|financ|audit|bank|tax/i], ["analyst", /data|analy/i], ["developer", /develop|software|engineer|program|web/i], ["student", /student|intern|fresher|trainee/i], ["sales", /sales|market|store|shop|manager/i]];
const QUICK: Who[] = ["teacher", "nurse", "sales", "accountant"];

/** The end of the home page: name a job, watch it land on a resume, and start. */
export function Finish() {
  const router = useRouter(), [job, setJob] = useState(""), [who, setWho] = useState<Who>("nurse"), title = job.trim();
  const type = (v: string) => { setJob(v); const near = NEAR.find(([, re]) => re.test(v)); if (near) setWho(near[0]); };
  const resume = useMemo(() => { const d = SAMPLE_DATA[who]; return { id: who, name: "", updatedAt: 0, design: designFor(LOOK[who]), data: title ? { ...d, basics: { ...d.basics, title: title[0].toUpperCase() + title.slice(1) } } : d }; }, [who, title]);
  return (
    <section className="wrap pb-[clamp(14px,2vw,28px)]">
      <div className="panel grid overflow-clip bg-lime lg:grid-cols-[1.25fr_1fr]">
        <div className="px-[clamp(20px,4.5vw,72px)] pb-10 pt-[clamp(56px,8vw,120px)] lg:pb-[clamp(56px,8vw,120px)]">
          <Title className="max-w-[9em]">Which job are you going for?</Title>
          <p className="mt-5 max-w-[28em] text-lg leading-relaxed">Name it and start your first draft with AI.</p>
          <form className="mt-8 flex max-w-[620px] flex-col gap-2 rounded-[32px] bg-white p-2 sm:flex-row sm:rounded-full" onSubmit={(e) => { e.preventDefault(); startDraft(job); router.push("/create/ai"); }}>
            <input aria-label="The job you want" className="min-h-[58px] w-full min-w-0 rounded-full bg-transparent px-5 text-[clamp(18px,1.6vw,22px)] placeholder:text-soft focus:outline-none focus-visible:outline-3 focus-visible:outline-ink" placeholder="Store manager" maxLength={80} value={job} onChange={(e) => type(e.target.value)} />
            <button className="btn btn-main btn-lg go flex-none !justify-between">Start</button>
          </form>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Common jobs">{QUICK.map((k) => <button key={k} type="button" aria-pressed={job === SAMPLE_NAMES[k]} onClick={() => type(SAMPLE_NAMES[k])} className={`min-h-11 rounded-full border px-4 font-medium transition-colors ${job === SAMPLE_NAMES[k] ? "border-ink bg-ink text-white" : "border-ink/30 hover:border-ink hover:bg-white/40"}`}>{SAMPLE_NAMES[k]}</button>)}</div>
          <p className="mt-8">Prefer to type it yourself? <Link className="font-semibold underline" href="/create">Start step by step</Link></p>
        </div>
        <div className="relative h-[340px] sm:h-[440px] lg:h-auto" aria-hidden><div className="absolute left-1/2 top-4 w-[min(440px,82%)] -translate-x-1/2 lg:left-0 lg:top-[14%] lg:w-[min(500px,88%)] lg:translate-x-0"><div key={who} className="deal paper overflow-hidden rounded-2xl"><ResumeThumb resume={resume} /></div></div></div>
      </div>
    </section>
  );
}
