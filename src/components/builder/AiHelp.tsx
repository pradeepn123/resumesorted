"use client";
import { Check, LoaderCircle, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { createContext, useContext, useId, useState } from "react";
import { create } from "zustand";
import type { Ask } from "@/lib/ai";
import { useSession } from "@/lib/auth-client";
import { exampleParts } from "@/lib/sample";
import { useResumes } from "@/lib/store";
import { itemTitle, splitSkills, type Item, type ResumeData } from "@/lib/types";

/** The open resume, and the page to come back to after logging in. */
export const AiPlace = createContext({ id: "", back: "/dashboard" });
/** The job ad pasted under Score, shared with the AI. Kept until the page is closed. */
export const useJobAd = create<{ ad: string }>(() => ({ ad: "" }));

export async function askAi<T>(ask: Ask): Promise<T & { left: number | null }> {
  let r: Response;
  try { r = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(ask) }); }
  catch { throw new Error("The site could not be reached. Check your connection and try again."); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "The AI did not finish. Try again.");
  return j;
}
/** What the AI gets to read: no contact details, and no example text. */
export function forAi(d: ResumeData): string {
  const ex = exampleParts(d);
  return [ex.has("basics") ? "" : d.basics.title, ...d.sections.filter((s) => s.visible && !ex.has(s.id)).map((s) => `${s.title}\n${s.items.map((i) => [itemTitle(i), i.subtitle, [i.start, i.end].filter(Boolean).join(" to "), i.text].filter(Boolean).join("\n")).join("\n")}`)].filter(Boolean).join("\n\n").slice(0, 14000);
}

type Kind = Extract<Ask, { task: "write" }>["kind"];
const HINT: Record<Kind, string> = { summary: "Example: aimed at a frontend job, mention my open source work", points: "Example: I built the login page and fixed slow reports", skills: "Example: skills for a data analyst job", details: "Example: my final year project won first prize" };
export function AiHelp({ kind, section, item, job, set }: { kind: Kind; section: string; item: Item; job: string; set: (t: string) => void }) {
  const { id, back } = useContext(AiPlace), { data: session } = useSession(), ad = useJobAd((s) => s.ad), box = useId();
  const [open, setOpen] = useState(false), [ask, setAsk] = useState(""), [busy, setBusy] = useState(""), [error, setError] = useState(""), [left, setLeft] = useState<number | null>(null);
  const [res, setRes] = useState<{ mode: "new" | "improve"; options: string[] } | null>(null);
  const text = item.text, adds = res?.mode === "new" && kind !== "summary";
  const go = async (mode: "new" | "improve") => {
    setBusy(mode); setError("");
    try {
      const d = useResumes.getState().resumes[id]?.data;
      const entry = kind === "summary" || kind === "skills" ? job : [itemTitle(item), item.subtitle, [item.start, item.end].filter(Boolean).join(" to ")].filter(Boolean).join(", ");
      const r = await askAi<{ options: string[] }>({ task: "write", mode, kind, section, entry: entry.slice(0, 500), ask, text: text.slice(0, 6000), resume: d ? forAi(d) : "", jobAd: ad.slice(0, 8000) });
      setRes({ mode, options: r.options }); setLeft(r.left);
    } catch (e) { setError((e as Error).message); }
    setBusy("");
  };
  const has = (o: string) => (!adds ? text.trim() === o : kind === "skills" ? splitSkills(text).some((x) => x.toLowerCase() === o.toLowerCase()) : text.includes(o));
  const use = (o: string) => set(!adds ? o : kind === "skills" ? [...splitSkills(text), o].join(", ") : [text.trimEnd(), o].filter(Boolean).join("\n"));
  return (
    <div className="col-span-2 rounded-2xl bg-lime/50">
      <button type="button" className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left font-semibold text-ink" aria-expanded={open} onClick={() => setOpen(!open)}><Sparkles className="size-[18px]" aria-hidden /><span className="flex-1">Write with AI</span><span aria-hidden>{open ? "−" : "+"}</span></button>
      {open && (session ? (
        <div className="space-y-3 px-3.5 pb-3.5">
          <div><label className="label" htmlFor={box}>Tell the AI what you want, in your own words (optional)</label><textarea id={box} className="field" rows={2} maxLength={600} value={ask} placeholder={HINT[kind]} onChange={(e) => setAsk(e.target.value)} /></div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-main btn-sm" disabled={Boolean(busy)} onClick={() => go("new")}>{busy === "new" && <LoaderCircle className="size-4 animate-spin" />}{kind === "skills" ? "Suggest skills" : "Write for me"}</button>
            {text.trim() && <button type="button" className="btn btn-line btn-sm" disabled={Boolean(busy)} onClick={() => go("improve")}>{busy === "improve" && <LoaderCircle className="size-4 animate-spin" />}{kind === "skills" ? "Tidy my list" : "Improve my text"}</button>}
          </div>
          <div aria-live="polite" className="space-y-2">
            {busy && <p className="text-[15px] text-soft">Writing. This can take up to 20 seconds.</p>}
            {error && <p role="alert" className="rounded-md bg-[#fbe6e4] px-3 py-2 text-[15px] text-danger">{error}</p>}
            {res && !busy && <>
              <div className={kind === "skills" && adds ? "flex flex-wrap gap-2" : "space-y-2"}>
                {res.options.map((o) => <button type="button" key={o} disabled={has(o)} onClick={() => use(o)} className="flex items-start gap-2 rounded-md border-[1.5px] border-line bg-white px-3 py-2 text-left text-[15px] leading-snug hover:border-brand disabled:opacity-60">{has(o) ? <Check className="mt-0.5 size-4 flex-none text-ok" aria-label="Added" /> : <Plus className="mt-0.5 size-4 flex-none text-brand" aria-hidden />}<span className="whitespace-pre-line">{o}</span></button>)}
              </div>
              <p className="text-sm text-soft">{adds ? "Click to add." : "Click to replace your text. Undo brings the old text back."} AI can be wrong: keep only what is true, and fill in any [blanks].</p>
            </>}
          </div>
          <p className="text-sm text-soft">{ad.trim() ? "Matched to the job ad you pasted under Score. " : ""}{left !== null && `${left} AI ${left === 1 ? "request" : "requests"} left. `}Your resume text is sent to the AI, without your contact details.</p>
        </div>
      ) : <p className="px-3.5 pb-3.5 text-[15px]"><Link className="font-semibold underline" href={`/signup?next=${back}`}>Create a free account</Link> or <Link className="font-semibold underline" href={`/login?next=${back}`}>log in</Link> to use AI writing. Your resume comes with you.</p>)}
    </div>
  );
}
