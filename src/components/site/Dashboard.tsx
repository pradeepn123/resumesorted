"use client";
import { Copy, Download, Gauge, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { SaveState } from "@/components/builder/SaveState";
import { Away, useAway } from "@/components/auth/Away";
import { RewardStrip } from "./Invite";
import { PageTop } from "./PageTop";
import { usePlan } from "./plan";
import { day } from "@/components/download/access";
import { useHydrated } from "@/lib/hydrated";
import { JOBS_ON } from "@/lib/site";
import { useResumes } from "@/lib/store";
import type { Resume } from "@/lib/types";

export function Dashboard() {
  const ready = useHydrated();
  const { resumes, duplicate, remove, restore } = useResumes();
  const [gone, setGone] = useState<Resume | null>(null);
  const plan = usePlan(), away = useAway();
  const list = ready ? Object.values(resumes).sort((a, b) => b.updatedAt - a.updatedAt) : [];
  if (ready && away) return <Away />;
  return (
    <>
      <PageTop title="My resumes" side={<><Link className="btn btn-line" href="/import">Import a file</Link><Link className="btn btn-main" href="/create">New resume</Link></>} />
      <div className="wrap min-h-[50vh] py-12">
      {list.length > 0 && <p className="mb-8 text-soft"><SaveState /></p>}
      <RewardStrip s={plan} />
      {gone && <div role="status" className="mb-6 flex items-center justify-between gap-4 rounded-md bg-ink px-5 py-3 text-white"><span>Deleted {gone.name}.</span><button className="font-semibold underline" onClick={() => { restore(gone); setGone(null); }}>Undo</button></div>}
      {ready && !list.length && <div className="card bg-white px-6 py-14 text-center"><p className="text-2xl font-bold">No resumes yet</p><p className="mt-1 text-soft">Create one step by step, or import the resume you have. If you made one while logged in, log in to see it.</p></div>}
      <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4">
        {list.map((r) => (
          <article key={r.id} className="reveal flex min-w-0 items-center gap-4 sm:block">
            <Link href={`/builder/${r.id}`} aria-label={`Edit ${r.name}`} className="paper tilt block w-28 flex-none overflow-hidden rounded-md sm:w-auto"><ResumeThumb resume={r} /></Link>
            <div className="min-w-0 flex-1 sm:mt-3 sm:flex sm:items-start sm:gap-1">
              <div className="min-w-0 flex-1"><h2 className="truncate text-lg font-bold">{r.name}</h2><p className="text-[15px] text-soft">Edited {new Date(r.updatedAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</p>{plan?.covered[r.id] && <p className="text-[15px] font-semibold">Download until {day(plan.covered[r.id])}</p>}<p className="flex flex-wrap gap-x-4"><Link className="tap font-semibold underline" href={`/letter/${r.id}`}>{r.data.letter ? "Cover letter" : "Add cover letter"}</Link>{JOBS_ON && <Link className="tap font-semibold underline" href={`/jobs?resume=${r.id}`}>Find jobs</Link>}</p></div>
              <div className="-ml-2 mt-2 flex flex-none gap-1 sm:ml-0 sm:mt-0"><Link className="icon-btn" aria-label={`Download ${r.name}`} title="Download" href={`/download/${r.id}`}><Download className="size-[18px]" /></Link>
              <Link className="icon-btn" aria-label={`Check ${r.name}`} title="See the score" href={`/builder/${r.id}?tab=score`}><Gauge className="size-[18px]" /></Link>
              <button className="icon-btn" aria-label={`Duplicate ${r.name}`} title="Duplicate" onClick={() => duplicate(r.id)}><Copy className="size-[18px]" /></button>
              <button className="icon-btn" aria-label={`Delete ${r.name}`} title="Delete" onClick={() => { remove(r.id); setGone(r); }}><Trash2 className="size-[18px]" /></button></div>
            </div>
          </article>
        ))}
      </div>
      </div>
    </>
  );
}
