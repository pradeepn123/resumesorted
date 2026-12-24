"use client";
import { Check, FileText, Plus } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { SAMPLES } from "@/lib/store";
import { designFor, getTemplate } from "@/lib/templates";
import { useSeen } from "./Seen";

const LINES = [["made five landing pages, html css js", "Delivered five landing pages in HTML, CSS and JavaScript"], ["lighthouse score went from 61 to 93", "Improved average Lighthouse performance score from 61 to 93"]];
const LOOKS = ["orbit", "horizon", "harbour", "metro"];
const student = SAMPLES.student();

function Looks({ play }: { play: boolean }) {
  const [look, setLook] = useState(0), [mine, setMine] = useState(false);
  // Shows each design once, then rests on the first. Stops as soon as you choose one.
  useEffect(() => {
    if (!play || mine || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0;
    const t = setInterval(() => { n++; setLook(n % LOOKS.length); if (n === LOOKS.length) clearInterval(t); }, 1100);
    return () => clearInterval(t);
  }, [mine, play]);
  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Design">{LOOKS.map((id, i) => <button key={id} aria-pressed={i === look} onClick={() => { setMine(true); setLook(i); }} className={`btn btn-sm ${i === look ? "bg-ink text-white" : "bg-cream hover:bg-sand"}`}><span className="size-3 rounded-full" style={{ background: getTemplate(id).accent }} />{getTemplate(id).name}</button>)}</div>
      <div className="paper relative mx-auto h-[300px] w-[min(400px,100%)] overflow-hidden rounded-t-xl">
        {LOOKS.map((id, i) => <div key={id} className="absolute inset-0 bg-white transition-[clip-path] duration-700 ease-out" style={{ clipPath: i <= look ? "inset(0)" : "inset(0 0 0 100%)" }}><ResumeThumb resume={{ id, name: "", updatedAt: 0, design: designFor(id), data: student }} /></div>)}
      </div>
    </div>
  );
}
function Card({ tint, title, text, className = "", children }: { tint: string; title: string; text: string; className?: string; children: (play: boolean) => ReactNode }) {
  const [ref, seen] = useSeen<HTMLLIElement>("0px 0px -30% 0px");
  return (
    <li ref={ref} className={`card reveal flex flex-col justify-between gap-8 overflow-clip p-[clamp(24px,2.6vw,38px)] ${seen ? "" : "wait"} ${tint} ${className}`}>
      <div><h3 className="font-head text-[clamp(25px,2.1vw,31px)] font-semibold leading-[1.12] tracking-[-.02em]">{title}</h3><p className="mt-3 max-w-[30em] leading-relaxed opacity-80">{text}</p></div>
      {children(seen)}
    </li>
  );
}
const at = (s: number) => ({ animationDelay: `${s}s` });
const WORDS: [string, boolean][] = [["JavaScript", true], ["React", true], ["Docker", false], ["Git", true], ["MySQL", true], ["Testing", false]];
export const Bento = () => (
  <ul className="grid gap-4 md:grid-cols-6 lg:gap-5">
    <Card className="on-dark md:col-span-6 lg:col-span-3" tint="bg-ink text-white" title="AI fixes the wording" text="Rough notes become clear lines. When a number is missing, it leaves a blank for you to fill in.">{() => (
      <div className="space-y-3">{LINES.map(([a, b], i) => <div key={a} className="rounded-2xl bg-coal p-5"><p className="strike inline text-white/60" style={at(0.5 + i * 1.3)}>{a}</p><p className="wipe mt-2 text-[clamp(18px,1.5vw,21px)] font-semibold leading-snug text-lime" style={at(0.95 + i * 1.3)}>{b}</p></div>)}</div>
    )}</Card>
    <Card className="!pb-0 md:col-span-6 lg:col-span-3" tint="bg-white" title="New design, same words" text="Switch whenever you like. Nothing you typed is lost.">{(play) => <Looks play={play} />}</Card>
    <Card className="md:col-span-2" tint="bg-lilac" title="Match the job ad" text="Paste the ad and see which of its words your resume has, and which it misses.">{() => (
      <ul className="flex flex-wrap gap-2">{WORDS.map(([w, ok], i) => <li key={w} className={`pop flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[15px] font-semibold ${ok ? "bg-white" : "border-[1.5px] border-dashed border-ink/50"}`} style={at(0.2 + i * 0.16)}>{ok ? <Check className="size-4" strokeWidth={3} aria-label="Found" /> : <Plus className="size-4" aria-label="Missing" />}{w}</li>)}</ul>
    )}</Card>
    <Card className="md:col-span-2" tint="bg-peach" title="Bring your old resume" text="Your PDF, Word or Excel file is sorted into sections you can edit.">{() => (
      <div className="flex items-end gap-4" aria-hidden><div className="drop grid h-28 w-[84px] flex-none place-items-center rounded-xl bg-ink text-sm font-semibold text-white"><span className="text-center"><FileText className="mx-auto mb-1.5 size-6 text-lime" />old.pdf</span></div><div className="flex-1 space-y-2">{["Experience", "Projects", "Skills"].map((t, i) => <p key={t} className="wipe rounded-xl bg-white px-4 py-2 text-[15px] font-semibold" style={at(0.7 + i * 0.25)}>{t}</p>)}</div></div>
    )}</Card>
    <Card className="md:col-span-2" tint="bg-mint" title="Take it as PDF or Word" text="The PDF holds real text, so application software can read it.">{() => (
      <div className="flex gap-3" aria-hidden>{["PDF", "Word"].map((t, i) => <div key={t} className="pop flex-1 rounded-2xl bg-white p-4" style={at(0.3 + i * 0.3)}><p className="font-head text-2xl font-semibold">{t}</p><div className="mt-5 h-2 overflow-hidden rounded-full bg-ink/10"><div className="fill h-full bg-ink" style={at(0.8 + i * 0.3)} /></div></div>)}</div>
    )}</Card>
  </ul>
);
