"use client";
import { Check as Tick, ChevronRight, Info, MapPin, Wand2 } from "lucide-react";
import { useState } from "react";
import { GROUPS, type Check, type Found, type Report } from "@/lib/check";

const HOLD = 3;
function Lines({ found, fix }: { found: Found[]; fix?: (f: Found[]) => void }) {
  const [all, setAll] = useState(false), able = found.filter((f) => f.fix !== undefined);
  return (
    <div className="mt-2.5">
      <ul className="space-y-1.5">{(all ? found : found.slice(0, HOLD)).map((f, i) => (
        <li key={i} className="flex items-start gap-2 rounded-xl bg-cream px-3 py-2 text-[15px] leading-snug">
          <span className="min-w-0 flex-1 break-words">{f.text}{f.fix !== undefined && f.fix.length < 40 && <> <span aria-label="should be">→</span> <b className="font-semibold">{f.fix}</b></>}</span>
          {fix && f.fix !== undefined && <button type="button" className="-my-1 flex-none rounded-full bg-lime px-3 py-1 font-semibold hover:bg-[#e6fa7d]" aria-label={`Fix ${f.text}`} onClick={() => fix([f])}>Fix</button>}
        </li>
      ))}</ul>
      <div className="flex flex-wrap gap-x-5">
        {found.length > HOLD && <button type="button" className="mt-2 text-[15px] font-semibold underline" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show ${found.length - HOLD} more`}</button>}
        {fix && able.length > 1 && <button type="button" className="mt-2 inline-flex items-center gap-1.5 text-[15px] font-semibold underline" onClick={() => fix(able)}><Wand2 className="size-4" aria-hidden />Fix all {able.length}</button>}
      </div>
    </div>
  );
}
interface Props {
  report: Report;
  /** Applies ready-made corrections. */
  fix?: (f: Found[]) => void;
  /** Opens the part of the editor a check is about. */
  go?: (target: string) => void;
  /** Numbers of the checks that can be shown on the page. */
  pins?: Map<string, number>; picked?: string; show?: (id: string) => void;
}
export function Findings({ report, fix, go, pins, picked, show }: Props) {
  return (
    <div className="space-y-8">
      {report.groups.map((g) => {
        const mine = report.checks.filter((c) => c.group === g.id), todo = mine.filter((c) => !c.ok).sort((a, b) => b.weight - a.weight), done = mine.filter((c) => c.ok), [title, about] = GROUPS[g.id];
        return (
          <section key={g.id}>
            <div className="flex items-baseline justify-between gap-3"><h2 className="font-head text-xl font-semibold tracking-[-.02em]">{title}</h2><span className="flex-none text-[15px] font-semibold tabular-nums">{g.todo ? `${g.todo} to fix` : "All good"}</span></div>
            <p className="text-[15px] text-soft">{about}</p>
            {todo.length > 0 && <ul className="mt-3 space-y-2.5">{todo.map((c) => <Row key={c.id} c={c} {...{ fix, go, picked, show }} pin={pins?.get(c.id)} />)}</ul>}
            {done.length > 0 && <ul className="mt-3 space-y-1 text-[15px]">{done.map((c) => <li key={c.id} className="flex gap-2.5"><Tick className="mt-0.5 size-[18px] flex-none text-ok" aria-label="Passed" />{c.label}</li>)}</ul>}
          </section>
        );
      })}
      {report.notes.length > 0 && <section><h2 className="font-head text-xl font-semibold tracking-[-.02em]">Worth knowing</h2><p className="text-[15px] text-soft">These do not change your score.</p><ul className="mt-3 space-y-2.5">{report.notes.map((c) => <Row key={c.id} c={c} note />)}</ul></section>}
    </div>
  );
}
function Row({ c, fix, go, pin, picked, show, note }: { c: Check; pin?: number; note?: boolean } & Omit<Props, "report" | "pins">) {
  const on = picked === c.id;
  return (
    <li id={`check-${c.id}`} className={`scroll-mt-24 rounded-2xl border-[1.5px] bg-white px-4 py-3.5 ${on ? "border-ink" : "border-transparent"}`}>
      <div className="flex items-start gap-3">
        <span className={`mt-px grid size-6 flex-none place-items-center rounded-full text-[13px] font-bold ${note ? "bg-lilac" : "bg-peach"}`} aria-hidden>{note ? <Info className="size-3.5" /> : (pin ?? "!")}</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{c.label}</h3><p className="text-soft">{c.tip}</p>
          {c.found && c.found.length > 0 && <Lines found={c.found} fix={fix} />}
          {(go || (pin && show)) && !note && <div className="mt-2.5 flex flex-wrap gap-x-5">
            {pin && show && <button type="button" aria-pressed={on} className="inline-flex items-center gap-1.5 text-[15px] font-semibold underline" onClick={() => show(c.id)}><MapPin className="size-4" aria-hidden />Show on the page</button>}
            {go && <button type="button" className="inline-flex items-center gap-0.5 text-[15px] font-semibold underline" onClick={() => go(c.target)}>{c.target === "design" ? "See templates" : "Go to this part"}<ChevronRight className="size-4" aria-hidden /></button>}
          </div>}
        </div>
      </div>
    </li>
  );
}
/** The two results, side by side, and what they do not mean. */
export function Scores({ report, wide }: { report: Report; wide?: boolean }) {
  const bar = (v: number) => <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15" aria-hidden><div className="h-full origin-left rounded-full bg-lime transition-transform duration-500" style={{ transform: `scaleX(${v / 100})` }} /></div>;
  return (
    <div className="card on-dark bg-ink p-6 text-white">
      <div className={`grid gap-6 ${wide ? "sm:grid-cols-2 sm:gap-10" : ""}`} aria-live="polite">
        <div><p className="font-semibold">Resume score</p><p className="flex items-baseline gap-2"><span className="display text-7xl tabular-nums text-lime">{report.score}</span><span className="text-white/70">out of 100</span></p>{bar(report.score)}</div>
        <div><p className="font-semibold">ATS check</p><p className="flex items-baseline gap-2"><span className={`display tabular-nums text-lime ${wide ? "text-7xl" : "text-5xl"}`}>{report.readable}%</span><span className="text-white/70">of reading and layout checks passed</span></p>{bar(report.readable)}</div>
      </div>
      <p className="mt-4 text-[15px] text-white/75">ATS is the software employers use to sort applications. Each one is different, so no website can give an official ATS score. This is a checklist of what commonly goes wrong.</p>
    </div>
  );
}
