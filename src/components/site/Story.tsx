"use client";
import { ChevronsLeftRight, Gauge, Palette, PenLine } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { runChecks } from "@/lib/check";
import { SAMPLE_DATA } from "@/lib/sample";
import { designFor } from "@/lib/templates";
import { emptyBasics, newSection, type ResumeData } from "@/lib/types";
import { Title, useSeen } from "./Seen";

const NOW = ["looking after north region, sales up 18%", "12 people in my team, 5 cities", "opened 40 dealer accounts, 34 still active"];
const BEFORE = ["hit target 14 of 18 quarters", "trained 6 new people"];
/** The notes typed in as they are, so that both scores are the ones the checker really gives. */
const ROUGH: ResumeData = { basics: { ...emptyBasics(), name: "Vikram Singh", title: "sales manager", location: "delhi", phone: "98 5550 0139" }, sections: [newSection("experience", [{ title: "area sales manager", subtitle: "northwind", start: "2022", text: NOW.join("\n") }, { title: "sales", subtitle: "contoso home", start: "2017", end: "2021", text: BEFORE.join("\n") }]), newSection("education", [{ title: "mba", field: "marketing" }])] };
const make = (data: ResumeData) => ({ id: "story", name: "", updatedAt: 0, design: designFor("horizon"), data });
const DONE = make(SAMPLE_DATA.sales), FROM = runChecks(make(ROUGH)).score, TO = runChecks(DONE).score;
const STEPS = [
  [PenLine, "Tell us about you", "Type it, describe it to the AI, or import the resume you have."],
  [Gauge, "Improve the lines", "Follow the score and let the AI suggest stronger wording."],
  [Palette, "Choose a design", "Change the template, colour, font and spacing. Your words stay the same."],
] as const;

const Side = ({ right, name, score, children }: { right?: boolean; name: string; score: number; children: ReactNode }) => (
  <div className={`absolute inset-0 ${right ? "sheet-after bg-lilac" : "bg-peach"}`}>
    <div className={`absolute top-6 lg:top-14 ${right ? "right-5 text-right lg:right-[clamp(28px,3.6vw,52px)]" : "left-5 lg:left-[clamp(28px,3.6vw,52px)]"}`}><p className="text-[17px] font-semibold lg:text-xl">{name}</p><p className="display mt-1 text-[clamp(52px,7.5vw,108px)] !leading-none tabular-nums">{score}</p><p className="mt-1 text-[15px] text-ink/75">Score out of 100</p></div>
    <div className="sheet paper overflow-hidden rounded-xl">{children}</div>
  </div>
);
const List = ({ items }: { items: string[] }) => <>{items.map((t) => <p key={t}>- {t}</p>)}</>;

/** One page, twice: as rough notes and as a finished resume. Drag the handle to go from one to the other. */
export function Story() {
  const [ref, seen] = useSeen<HTMLDivElement>("0px 0px -35% 0px"), range = useRef<HTMLInputElement>(null), touched = useRef(false);
  const show = (v: number) => { const x = Math.min(100, Math.max(0, v)); ref.current!.style.setProperty("--x", `${x}%`); range.current!.value = String(Math.round(x)); };
  const point = (e: { clientX: number }) => { touched.current = true; const b = ref.current!.getBoundingClientRect(); show(((e.clientX - b.left) / b.width) * 100); };
  // The first time it is seen, the resume sweeps over the notes and settles near the middle.
  useEffect(() => {
    if (!seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t0 = performance.now(), ease = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2); let f = 0;
    const tick = (t: number) => {
      if (touched.current) return;
      const s = Math.max(0, t - t0 - 300), a = Math.min(1, s / 1700), b = Math.min(1, Math.max(0, s - 1900) / 1100);
      show(100 - 88 * ease(a) + 30 * ease(b));
      if (b < 1) f = requestAnimationFrame(tick);
    };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);
  return (
    <section className="wrap pt-[clamp(88px,12vw,180px)]">
      <div className="mb-[clamp(28px,4vw,56px)] flex flex-wrap items-end justify-between gap-x-10 gap-y-5"><Title className="max-w-[11em]">From rough notes to ready to send</Title><p className="max-w-[22em] text-lg leading-relaxed text-soft">The same person and the same work. Drag the handle to see the difference.</p></div>
      <div ref={ref} className="compare panel relative h-[560px] cursor-ew-resize touch-pan-y select-none overflow-clip sm:h-[640px] lg:h-[clamp(560px,80svh,740px)]"
        onPointerDown={(e) => { if (e.pointerType === "mouse") e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (e.buttons) point(e); }} onClick={point}>
        <Side name="Rough notes" score={FROM}>
          <div className="notes" aria-hidden><p className="notes-name">Vikram Singh</p><p>sales manager, delhi. 98 5550 0139</p><br /><p><u>northwind, 2022 till now</u></p><List items={NOW} /><br /><p><u>before that: contoso home, 2017 to 2021</u></p><List items={BEFORE} /><br /><p>MBA marketing, 2017</p><p>hindi, punjabi, english</p><p>excel, crm, good at negotiation</p></div>
        </Side>
        <Side right name="Ready to send" score={TO}><ResumeThumb resume={DONE} /></Side>
        <input ref={range} type="range" min={0} max={100} step={1} defaultValue={42} className="peer sr-only" aria-label="Show more of the rough notes or more of the finished resume" onClick={(e) => e.stopPropagation()} onChange={(e) => { touched.current = true; show(+e.target.value); }} />
        <div className="compare-line pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-ink peer-focus-visible:[&>span]:outline-4 peer-focus-visible:[&>span]:outline-offset-2 peer-focus-visible:[&>span]:outline-brand" aria-hidden><span className="absolute left-1/2 top-[64%] grid size-14 -translate-x-1/2 place-items-center rounded-full bg-ink text-white shadow-[0_10px_30px_-8px_#0c1230b3]"><ChevronsLeftRight className="size-6" /></span></div>
      </div>
      <ol className="mt-[clamp(28px,3.4vw,48px)] grid gap-x-10 gap-y-7 md:grid-cols-3">{STEPS.map(([Icon, t, d]) => <li key={t} className="flex gap-4"><span className="grid size-12 flex-none place-items-center rounded-full bg-ink text-lime"><Icon className="size-5" aria-hidden /></span><div><h3 className="font-head text-[22px] font-semibold leading-tight tracking-[-.02em]">{t}</h3><p className="mt-1.5 text-[17px] leading-relaxed text-soft">{d}</p></div></li>)}</ol>
    </section>
  );
}
