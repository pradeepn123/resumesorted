"use client";
import { cleared, leftovers } from "@/lib/sample";
import type { ResumeData } from "@/lib/types";
const list = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
type Edit = (fn: (d: ResumeData) => ResumeData) => void;
/** For the whole resume, or for the parts in `ids`. Only example text is ever taken out. */
export function ExampleNote({ edit, data, ids }: { edit: Edit; data?: ResumeData; ids?: string[] }) {
  const left = data && ids ? leftovers(data, ids) : [], here = "btn btn-sm bg-white hover:bg-ink hover:text-white";
  return (
    <div className="mb-5 rounded-2xl bg-peach/60 px-4 py-3.5">
      <p>{left.length ? <><b className="font-semibold">Still example text: {list(left)}.</b> Replace {left.length > 1 ? "them" : "it"}, or take {left.length > 1 ? "them" : "it"} out.</> : <><b className="font-semibold">This is example text.</b> Type over it, or start with empty boxes. Undo brings it back.</>}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {ids && <button type="button" className={here} onClick={() => edit((d) => cleared(d, ids))}>{left.length ? "Take out" : "Start empty"}</button>}
        <button type="button" className={ids ? "tap font-medium underline" : here} onClick={() => edit((d) => cleared(d))}>Clear all example text</button>
      </div>
    </div>
  );
}
