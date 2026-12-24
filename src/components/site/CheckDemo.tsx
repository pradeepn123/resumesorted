"use client";
import { Check, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { runChecks } from "@/lib/check";
import { SAMPLES } from "@/lib/store";
import { designFor } from "@/lib/templates";

const LINES = [
  ["Responsible for the checkout page", "Rebuilt the checkout page, cutting drop-off by 12%"],
  ["Was part of the testing work", "Wrote 26 browser tests that caught layout bugs before release"],
  ["Helping interns", "Mentored two interns who both joined full time"],
];
/** Counts from the old number to the new one, so a change is seen. */
function Count({ to }: { to: number }) {
  const [n, setN] = useState(to), from = useRef(to);
  useEffect(() => {
    const start = from.current, t0 = performance.now(); let f = 0;
    if (start === to) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = to; setN(to); return; }
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / 600), v = Math.round(start + (to - start) * (1 - (1 - k) ** 3)); from.current = v; setN(v); if (k < 1) f = requestAnimationFrame(tick); };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, [to]);
  return <span aria-hidden>{n}</span>;
}
/** Runs the real checks on a sample with three lines the visitor can switch. */
export function CheckDemo() {
  const [on, setOn] = useState([false, false, false]);
  const [data] = useState(SAMPLES.developer);
  const text = LINES.map((l, i) => l[on[i] ? 1 : 0]).join("\n");
  const { score, checks } = runChecks({
    id: "demo", name: "", updatedAt: 0, design: designFor("ledger"),
    data: { ...data, sections: data.sections.map((s) => (s.type === "experience" ? { ...s, items: [{ ...s.items[0], text }] } : s.type === "projects" ? { ...s, items: [{ ...s.items[0], text: "" }] } : s)) },
  });
  const show = checks.filter((c) => ["verbs", "numbers", "bullets", "contact"].includes(c.id));
  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr] lg:gap-5">
      <div className="grid gap-4">
        {LINES.map((l, i) => (
          <button key={l[0]} aria-pressed={on[i]} onClick={() => setOn(on.map((v, n) => (n === i ? !v : v)))} className="card group flex items-center gap-5 bg-white p-[clamp(20px,2vw,30px)] text-left transition-transform hover:-translate-y-1">
            <span className={`grid size-12 flex-none place-items-center rounded-full transition-colors ${on[i] ? "bg-lime" : "bg-cream group-hover:bg-lime"}`} aria-hidden>{on[i] ? <Check className="size-5" strokeWidth={3} /> : <Sparkles className="size-5" />}</span>
            <span><span key={String(on[i])} className={`block text-[clamp(18px,1.6vw,22px)] font-semibold leading-snug ${on[i] ? "wipe" : ""}`}>{l[on[i] ? 1 : 0]}</span><span className="mt-1 block text-soft underline">{on[i] ? "Show the weak version" : "Rewrite this line"}</span></span>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="card bg-ink p-[clamp(26px,3vw,44px)] text-white">
        <p className="flex items-baseline gap-3"><span className="display text-[clamp(96px,11vw,156px)] !leading-none tabular-nums text-lime"><span className="sr-only">{score}</span><Count to={score} /></span><span className="text-lg text-white/70">out of 100</span></p>
        <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/15" aria-hidden><div className="h-full origin-left rounded-full bg-lime transition-transform duration-700 ease-out" style={{ transform: `scaleX(${score / 100})` }} /></div>
        <ul className="mt-7 space-y-2.5">
          {show.map((c) => <li key={c.id} className="flex gap-3">{c.ok ? <Check className="mt-0.5 size-5 flex-none text-lime" aria-label="Passed" /> : <X className="mt-0.5 size-5 flex-none text-peach" aria-label="To fix" />}<span><b className="font-semibold">{c.label}.</b> {!c.ok && <span className="text-white/75">{c.tip}</span>}</span></li>)}
        </ul>
      </div>
    </div>
  );
}
