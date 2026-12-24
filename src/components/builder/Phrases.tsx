"use client";
import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { roleFor, ROLES } from "@/lib/phrases";
import { splitSkills } from "@/lib/types";

/** Ready-made wording for the job. Clicking adds it to the text above. */
export function Phrases({ kind, job, text, set }: { kind: "summary" | "points" | "skills"; job: string; text: string; set: (t: string) => void }) {
  const [open, setOpen] = useState(false), [pick, setPick] = useState("");
  const role = ROLES.find((r) => r.name === pick) ?? roleFor(job);
  const list = kind === "summary" ? role.summary : kind === "points" ? role.points : splitSkills(role.skills);
  const has = (p: string) => (kind === "skills" ? splitSkills(text).some((s) => s.toLowerCase() === p.toLowerCase()) : text.includes(p));
  const add = (p: string) => { if (!has(p)) set(kind === "skills" ? [...splitSkills(text), p].join(", ") : kind === "summary" ? p : [text.trimEnd(), p].filter(Boolean).join("\n")); };
  return (
    <div className="col-span-2 rounded-2xl bg-sand/60">
      <button type="button" className="flex w-full items-center justify-between px-3.5 py-2.5 text-left font-semibold" aria-expanded={open} onClick={() => setOpen(!open)}>{kind === "skills" ? "Suggested skills" : "Ready-made phrases"}<span aria-hidden>{open ? "−" : "+"}</span></button>
      {open && (
        <div className="space-y-2.5 px-3.5 pb-3.5">
          <label className="flex flex-wrap items-center gap-2 text-[15px]">For<select className="field !w-auto !py-1.5" value={role.name} onChange={(e) => setPick(e.target.value)}>{ROLES.map((r) => <option key={r.name}>{r.name}</option>)}</select></label>
          <div className={kind === "skills" ? "flex flex-wrap gap-2" : "space-y-1.5"}>
            {list.map((p) => <button type="button" key={p} disabled={has(p)} onClick={() => add(p)} className="flex items-start gap-2 rounded-md border-[1.5px] border-line bg-white px-3 py-2 text-left text-[15px] leading-snug hover:border-brand disabled:opacity-60">{has(p) ? <Check className="mt-0.5 size-4 flex-none text-ok" /> : <Plus className="mt-0.5 size-4 flex-none text-brand" />}<span>{p}</span></button>)}
          </div>
          {kind !== "skills" && <p className="text-sm text-soft">Replace the words in [brackets]. {kind === "summary" && "Choosing one replaces your current summary."} Use only what is true for you.</p>}
          {kind === "skills" && <p className="text-sm text-soft">Add only skills you could talk about in an interview.</p>}
        </div>
      )}
    </div>
  );
}
