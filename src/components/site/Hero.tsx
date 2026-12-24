"use client";
import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { runChecks } from "@/lib/check";
import { useHydrated } from "@/lib/hydrated";
import { PLANS } from "@/lib/plans";
import { SAMPLE_DATA, type Who } from "@/lib/sample";
import { useResumes } from "@/lib/store";
import { designFor, getTemplate } from "@/lib/templates";
import { Words } from "./PageTop";

/** New visitors see the pitch; people coming back see their own latest resume. */
export function useLatest() {
  const ready = useHydrated(), resumes = useResumes((s) => s.resumes);
  return useMemo(() => (ready ? Object.values(resumes).sort((a, b) => b.updatedAt - a.updatedAt)[0] : undefined), [ready, resumes]);
}
export function MainButton({ className = "btn-main" }: { className?: string }) {
  const latest = useLatest();
  return <Link className={`btn btn-lg go ${className}`} href={latest ? `/builder/${latest.id}` : "/create"}>{latest ? "Finish your resume" : "Create my resume"}</Link>;
}

const score = (who: Who, look: string) => runChecks({ id: look, name: "", updatedAt: 0, design: designFor(look), data: SAMPLE_DATA[who] }).score;
const SCENES = [
  { from: "internship", rough: "made 5 landing pages in html, css and javascript", line: "Delivered five landing pages in HTML, CSS and JavaScript", score: score("student", "orbit") },
  { from: "first job", rough: "taught english and maths, 64 kids in 2 classes", line: "Taught English and maths to 64 children across two classes", score: score("teacher", "metro") },
  { from: "night shift", rough: "12 patients every night shift, surgery ward", line: "Cared for 12 patients a shift before and after surgery", score: score("nurse", "harbour") },
];
const WALL = [["horizon", "linen", "atlas", "pulse"], ["metro", "summit", "harbour", "studio"], ["orbit", "masthead", "signal", "quill"]].map((c) => c.map((id) => ({ id, name: "", updatedAt: 0, design: designFor(id), data: SAMPLE_DATA[getTemplate(id).who] })));
/** Tilted columns of resumes that drift past each other. Each column holds its pages twice, so the loop has no seam. */
const Wall = memo(function Wall() {
  return <div className="wall" aria-hidden>{WALL.map((col, i) => <div key={i} className="wall-col" style={{ animationDuration: `${[64, 78, 70][i]}s`, animationDirection: i % 2 ? "reverse" : "normal" }}>{[...col, ...col].map((r, n) => <div key={n} className="paper mb-[var(--gap)] overflow-hidden rounded-xl"><ResumeThumb resume={r} /></div>)}</div>)}</div>;
});

export function Hero() {
  const latest = useLatest(), box = useRef<HTMLElement>(null);
  const [now, setNow] = useState(0), [stop, setStop] = useState(false), [away, setAway] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  const s = SCENES[now];
  return (
    <section ref={box} className={`morning relative isolate -mt-[76px] overflow-clip ${stop || away ? "held" : ""}`}>
      <div className="wrap flex flex-col justify-center pt-[clamp(120px,17svh,190px)] lg:min-h-[max(640px,100svh)] lg:pb-14 lg:pt-[96px]">
        <div className="relative z-10 lg:w-[53%]">
          <h1 className="display text-[clamp(50px,min(7vw,13.5svh),104px)] !leading-[1.02] max-lg:text-[clamp(46px,13.2vw,104px)] max-[359px]:text-[42px]">
            <span className="sr-only">Turn your internship, first job or night shift into a resume.</span>
            <span aria-hidden><span className="block"><Words>Turn your</Words></span>
              <span key={now} className="block whitespace-nowrap text-brand"><Words>{s.from}</Words></span>
              <span className="block whitespace-nowrap"><Words>into a resume.</Words></span></span>
          </h1>
          <p className="rise mt-6 max-w-[27em] text-pretty text-[clamp(17px,1.4vw,20px)] leading-relaxed text-soft" style={{ animationDelay: ".35s" }}>{latest ? "Your resume is saved where you left it. Finish it today and start applying." : "Tell us what you have done in your own words. AI helps you write it, and you choose the design."}</p>
          <div className="rise mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: ".45s" }}><MainButton /><Link className="btn btn-line btn-lg" href={latest ? "/create" : "/create/ai"}>{latest ? "Start a new one" : "Write it with AI"}</Link></div>
          <p className="rise mt-6 text-[15px] text-soft" style={{ animationDelay: ".55s" }}>Free to build, ₹{PLANS.single.price} to download. <Link className="font-semibold text-ink underline" href="/import">Import a resume</Link></p>
        </div>
      </div>
      <div className="wall-box relative mt-12 h-[600px] sm:h-[680px] lg:absolute lg:inset-y-0 lg:left-[47%] 2xl:left-[53%] lg:right-0 lg:-z-10 lg:mt-0 lg:h-auto"><Wall /></div>
      <div className="absolute inset-x-[clamp(14px,4vw,40px)] bottom-5 z-20 sm:left-auto sm:w-[400px] lg:bottom-8 lg:right-[max(40px,calc(50%-620px))]">
        <div className="glass glass-card rise rounded-[28px] p-5" style={{ animationDelay: ".7s" }}>
          <div key={now} className="min-h-[148px]" aria-hidden>
            <p className="text-sm font-medium text-ink/75">You write</p><p className="wipe mt-0.5 leading-snug" style={{ animationDelay: ".2s", animationDuration: "1s" }}>{s.rough}</p>
            <div className="mt-3.5 flex items-baseline justify-between gap-3 text-sm font-medium text-ink/75"><p>Your resume says</p><p className="pop tabular-nums" style={{ animationDelay: "2s" }}>Score {s.score}</p></div><p className="wipe mt-0.5 text-[18px] font-semibold leading-snug" style={{ animationDelay: "1.2s", animationDuration: ".9s" }}>{s.line}</p>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <div className="grid flex-1 grid-cols-3 gap-1.5" role="group" aria-label="Example">{SCENES.map((x, i) => <button key={x.from} aria-label={x.from} aria-pressed={i === now} onClick={() => setNow(i)} className="group flex h-9 items-center"><span className="block h-[5px] w-full overflow-hidden rounded-full bg-ink/20 group-hover:bg-ink/35">{i === now && <span className="fill block h-full rounded-full bg-ink" style={{ animationDuration: "7.5s" }} onAnimationEnd={() => setNow((now + 1) % SCENES.length)} />}</span></button>)}</div>
            <button className="grid size-9 flex-none place-items-center rounded-full bg-white/50 hover:bg-white motion-reduce:hidden" aria-label={stop ? "Play the animation" : "Pause the animation"} onClick={() => setStop(!stop)}>{stop ? <Play className="size-4" /> : <Pause className="size-4" />}</button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** On phones the main button follows you once the first one has scrolled away. */
export function FollowButton() {
  const ref = useRef<HTMLDivElement>(null), [on, setOn] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setOn(!e.isIntersecting && e.boundingClientRect.top < 0));
    if (ref.current) seen.observe(ref.current);
    return () => seen.disconnect();
  }, []);
  return <><div ref={ref} /><div inert={!on} className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 transition-transform duration-300 md:hidden ${on ? "" : "translate-y-full"}`}><MainButton className="btn-main w-full !justify-between" /></div></>;
}
