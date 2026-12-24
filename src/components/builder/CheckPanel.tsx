"use client";
import { ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { Findings, Scores } from "@/components/check/Findings";
import { JobMatch } from "@/components/check/JobMatch";
import { Proofread } from "@/components/check/Proofread";
import { fixText, runChecks } from "@/lib/check";
import type { Resume, ResumeData } from "@/lib/types";

interface Props { resume: Resume; go: (target: string) => void; example: boolean; edit: (fn: (d: ResumeData) => ResumeData) => void }
export function CheckPanel({ resume, go, example, edit }: Props) {
  const report = useMemo(() => runChecks(resume), [resume]);
  return (
    <div className="space-y-8">
      {example && <button type="button" onClick={() => go("add")} className="flex w-full items-center gap-3 rounded-2xl bg-peach/60 px-4 py-3 text-left hover:bg-peach"><span className="flex-1"><b className="block font-semibold">Example text still counts here</b>Replace it with your own to see your real score.</span><ChevronRight className="size-5 flex-none" aria-hidden /></button>}
      <Scores report={report} />
      <Proofread data={resume.data} apply={edit} back={`/builder/${resume.id}?tab=score`} />
      <Findings report={report} go={go} fix={(l) => edit((d) => l.reduce((n, f) => fixText(n, f.text, f.fix ?? f.text), d))} />
      <JobMatch data={resume.data} />
    </div>
  );
}
