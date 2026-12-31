"use client";
import { ResumeThumb } from "@/components/resume/ResumePages";
import type { Resume } from "@/lib/types";

/** A resume, its name and one button. Nothing around it. */
export function TemplateCard({ resume, name, action, onUse, letter }: { resume: Resume; name: string; action: string; onUse: () => void; letter?: boolean }) {
  return (
    <article className="reveal flex min-w-0 flex-col">
      <button onClick={onUse} tabIndex={-1} aria-hidden className="paper tilt block w-full overflow-hidden rounded-lg sm:rounded-xl"><ResumeThumb resume={resume} letter={letter} /></button>
      <div className="mt-4 flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h3 className="font-head min-w-0 text-lg font-semibold leading-tight tracking-[-.02em] sm:text-[22px]">{name}</h3>
        <button className="btn btn-main btn-sm flex-none" aria-label={`${action}: ${name}`} onClick={onUse}>{action}</button>
      </div>
    </article>
  );
}
