"use client";
import { Copy, Gauge, Lock, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { SaveState } from "@/components/builder/SaveState";
import { RewardStrip } from "./Invite";
import { PageTop } from "./PageTop";
import { usePlan } from "./plan";
import { day } from "@/components/builder/Unlock";
import { isLocked } from "@/lib/plans";
import { useHydrated } from "@/lib/hydrated";
import { useResumes } from "@/lib/store";
import type { Resume } from "@/lib/types";

export function Dashboard() {
  const ready = useHydrated();
  const { resumes, duplicate, remove, restore } = useResumes();
  const [gone, setGone] = useState<Resume | null>(null);
  const plan = usePlan(), locked = (id: string) => Boolean(plan && isLocked(id, plan.covered, Boolean(plan.pass)));
  const list = ready ? Object.values(resumes).sort((a, b) => b.updatedAt - a.updatedAt) : [];
  return (
    <>
      <PageTop title="My resumes" side={<><Link className="btn btn-line" href="/import">Import a file</Link><Link className="btn btn-main" href="/create">New resume</Link></>} />
      <div className="wrap min-h-[50vh] py-12">
      {list.length > 0 && <p className="mb-8 text-soft"><SaveState /></p>}
      <RewardStrip s={plan} />
      {gone && <div role="status" className="mb-6 flex items-center justify-between gap-4 rounded-md bg-ink px-5 py-3 text-white"><span>Deleted {gone.name}.</span><button className="font-semibold underline" onClick={() => { restore(gone); setGone(null); }}>Undo</button></div>}
      {ready && !list.length && <div className="card bg-white px-6 py-14 text-center"><p className="text-2xl font-bold">No resumes yet</p><p className="mt-1 text-soft">Create one step by step, or import the resume you have. If you made one while logged in, log in to see it.</p></div>}
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((r) => (
          <article key={r.id} className="reveal min-w-0">
            <Link href={`/builder/${r.id}`} aria-label={locked(r.id) ? `${r.name}, locked. See the plans` : `Edit ${r.name}`} className="paper tilt relative block overflow-hidden rounded-md"><ResumeThumb resume={r} />{locked(r.id) && <span className="absolute inset-0 grid place-items-center bg-white/70"><span className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 font-semibold text-white"><Lock className="size-4" aria-hidden />Locked</span></span>}</Link>
            <div className="mt-3 flex items-start gap-1">
              <div className="min-w-0 flex-1"><h2 className="truncate text-lg font-bold">{r.name}</h2><p className="text-[15px] text-soft">Edited {new Date(r.updatedAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</p>{plan?.covered[r.id] && <p className="text-[15px] font-semibold">Download until {day(plan.covered[r.id])}</p>}</div>
              <Link className="icon-btn" aria-label={`Check ${r.name}`} title="See the score" href={`/builder/${r.id}?tab=score`}><Gauge className="size-[18px]" /></Link>
              <button className="icon-btn" aria-label={`Duplicate ${r.name}`} title="Duplicate" onClick={() => duplicate(r.id)}><Copy className="size-[18px]" /></button>
              <button className="icon-btn" aria-label={`Delete ${r.name}`} title="Delete" onClick={() => { remove(r.id); setGone(r); }}><Trash2 className="size-[18px]" /></button>
            </div>
          </article>
        ))}
      </div>
      </div>
    </>
  );
}
