"use client";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { create } from "zustand";
import { inTemplate } from "@/components/download/access";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { useHydrated } from "@/lib/hydrated";
import { SAMPLE_LETTERS } from "@/lib/letter";
import { blankResume, SAMPLE_DATA } from "@/lib/sample";
import { useResumes } from "@/lib/store";
import { designFor, getTemplate } from "@/lib/templates";
import type { Design } from "@/lib/types";

/** Undefined while closed. An empty design keeps the one the chosen resume has. */
const useAsk = create<{ design?: Partial<Design> }>(() => ({}));
/** Opens the letter for a resume they pick. With no resumes yet, it goes straight to a new letter. */
export function useLetterStart() {
  const router = useRouter(), make = useResumes((s) => s.create);
  const fresh = (design: Partial<Design>) => {
    const t = design.template ? getTemplate(design.template) : null;
    router.push(`/letter/${t ? make({ design: { ...designFor(t.id), ...design }, data: { ...structuredClone(SAMPLE_DATA[t.who]), letter: { ...SAMPLE_LETTERS[t.who] } }, name: `${t.name} resume` }) : make({ data: blankResume(), template: "horizon", name: "My resume" })}`);
  };
  return { fresh, start: (design: Partial<Design> = {}) => { if (Object.keys(useResumes.getState().resumes).length) useAsk.setState({ design }); else fresh(design); } };
}
export function WriteLetter() { const { start } = useLetterStart(); return <button className="btn btn-main btn-lg go" onClick={() => start()}>Write my cover letter</button>; }

/** Asks which resume the letter goes with. */
export function LetterDialog() {
  const { design } = useAsk(), { fresh } = useLetterStart(), router = useRouter(), ready = useHydrated(), { resumes, setDesign } = useResumes(), box = useRef<HTMLDialogElement>(null);
  const list = ready ? Object.values(resumes).sort((a, b) => b.updatedAt - a.updatedAt) : [], close = () => useAsk.setState({ design: undefined }), look = design?.template;
  useEffect(() => { if (design) box.current?.showModal(); else box.current?.close(); }, [design]);
  useEffect(() => close, []);
  const pick = (id: string) => { if (look && resumes[id].design.template !== look) setDesign(id, inTemplate(look, resumes[id].design)); router.push(`/letter/${id}`); };
  return (
    <dialog ref={box} onClose={close} aria-labelledby="pick-title" className="card m-auto max-h-[min(640px,calc(100dvh-32px))] w-[min(520px,calc(100vw-32px))] overflow-y-auto bg-white p-6 text-ink backdrop:bg-ink/50 sm:p-7">
      <div className="flex items-start justify-between gap-4"><h2 id="pick-title" className="font-head text-2xl font-semibold tracking-[-.02em]">Which resume is it for?</h2><button className="icon-btn -mr-2 -mt-1" aria-label="Close" onClick={close}><X className="size-5" /></button></div>
      <p className="mt-2 text-soft">The letter uses your name, contact details and design from it.{look && ` That resume changes to ${getTemplate(look).name} too, so they match.`}</p>
      <ul className="mt-5 space-y-2">{list.map((r) => <li key={r.id}><button className="flex w-full items-center gap-4 rounded-2xl border-2 border-line p-3 text-left hover:border-ink" onClick={() => pick(r.id)}><span className="paper w-12 flex-none overflow-hidden rounded"><ResumeThumb resume={r} /></span><span className="min-w-0"><span className="block truncate font-semibold">{r.name || "Untitled resume"}</span><span className="block text-[15px] text-soft">{r.data.letter ? "Has a cover letter" : "No cover letter yet"}</span></span></button></li>)}</ul>
      <button className="btn btn-line mt-4 w-full" onClick={() => design && fresh(design)}>{look ? "Start a new one from this example" : "Start a new one"}</button>
    </dialog>
  );
}
