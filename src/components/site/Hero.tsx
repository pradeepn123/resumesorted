"use client";
import { Check, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { runChecks } from "@/lib/check";
import { useHydrated } from "@/lib/hydrated";
import { PLANS } from "@/lib/plans";
import { SAMPLES, useResumes } from "@/lib/store";
import { designFor, getTemplate } from "@/lib/templates";
import { Glows, Words } from "./PageTop";

/** New visitors see the pitch; people coming back see their own latest resume. */
export function useLatest() {
  const ready = useHydrated(), resumes = useResumes((s) => s.resumes);
  return useMemo(() => (ready ? Object.values(resumes).sort((a, b) => b.updatedAt - a.updatedAt)[0] : undefined), [ready, resumes]);
}
export function MainButton({ className = "btn-main" }: { className?: string }) {
  const latest = useLatest();
  return <Link className={`btn btn-lg go ${className}`} href={latest ? `/builder/${latest.id}` : "/create"}>{latest ? "Finish your resume" : "Create my resume"}</Link>;
}

const make = (who: keyof typeof SAMPLES, look: string) => { const r = { id: look, name: "", updatedAt: 0, design: designFor(look), data: SAMPLES[who]() }; return { r, score: runChecks(r).score }; };
const SCENES = [
  { from: "side projects", rough: "made an app for the hostel menu, 600 students use it", line: "Built an app showing daily hostel menus, used by 600 students", ...make("student", "metro") },
  { from: "internship", rough: "fixed the site speed, lighthouse went 61 to 93", line: "Improved average Lighthouse performance score from 61 to 93", ...make("student", "orbit") },
  { from: "first job", rough: "sales dashboard every week, 45 managers use it", line: "Built a weekly sales dashboard used by 45 store managers", ...make("analyst", "horizon") },
  { from: "years of work", rough: "moved 40 api endpoints to types with 3 people", line: "Led a team of three moving 40 API endpoints to typed contracts", ...make("developer", "atlas") },
];
export function Hero() {
  const latest = useLatest(), box = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);
  const [[now, last], setScene] = useState([0, SCENES.length - 1]), [stop, setStop] = useState(false), [away, setAway] = useState(false);
  const show = (n: number) => setScene(([v, l]) => (n === v ? [v, l] : [n, v]));
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  // The page leans a little towards the pointer.
  const lean = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || stop || !stage.current) return;
    const b = box.current!.getBoundingClientRect();
    stage.current.style.transform = `rotateY(${((e.clientX - b.left) / b.width - 0.5) * 9}deg) rotateX(${(0.5 - (e.clientY - b.top) / b.height) * 7}deg)`;
  };
  const s = SCENES[now];
  return (
    <section ref={box} onPointerMove={lean} className={`relative isolate -mt-[76px] overflow-clip pt-[76px] ${stop || away ? "held" : ""}`}>
      <Glows moving="float" />
      <div className="wrap grid items-center gap-x-12 gap-y-14 pb-[clamp(40px,5vw,72px)] pt-[clamp(36px,5vw,72px)] lg:grid-cols-[1.02fr_1fr]">
        <div>
          <h1 className="display text-[clamp(42px,5.7vw,84px)] max-[359px]:text-[38px]">
            <span className="sr-only">Turn your side projects, internship or first job into a resume.</span>
            <span aria-hidden><span className="block"><Words>Turn your</Words></span>
              <span key={now} className="block whitespace-nowrap"><span className="mark wipe -mx-[.06em] px-[.06em]"><Words>{s.from}</Words></span></span>
              <span className="block whitespace-nowrap"><Words>into a resume.</Words></span></span>
          </h1>
          <p className="rise mt-6 max-w-[31em] text-pretty text-[clamp(17px,1.4vw,20px)] leading-relaxed text-soft" style={{ animationDelay: ".35s" }}>{latest ? "Your resume is saved where you left it. Finish it today and start applying." : "Tell us what you have done in your own words. AI helps you write it, and you choose the design."}</p>
          <div className="rise mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: ".45s" }}><MainButton /><Link className="btn btn-line btn-lg" href={latest ? "/create" : "/create/ai"}>{latest ? "Start a new one" : "Write it with AI"}</Link></div>
          <ul className="rise mt-9 flex flex-wrap gap-x-7 gap-y-2 border-t border-ink/10 pt-6 text-[15px] text-soft" style={{ animationDelay: ".55s" }}>{["Free to build", `₹${PLANS.single.price} to download`, "No subscription"].map((t) => <li key={t} className="flex items-center gap-2"><Check className="size-4 text-brand" strokeWidth={3} aria-hidden />{t}</li>)}</ul>
        </div>

        <div className="rise mx-auto w-full max-w-[560px]" style={{ animationDelay: ".2s" }}>
          <div className="relative [perspective:1300px]" aria-hidden>
            <div ref={stage} className="relative transition-transform duration-500 ease-out [transform-style:preserve-3d]">
              <div className="paper relative ml-auto aspect-[1/1.16] w-[84%] max-sm:aspect-[1/1.38] max-sm:w-[90%] overflow-hidden rounded-[18px]">
                {SCENES.map((x, i) => <div key={x.from} className={`absolute inset-0 bg-white ${i === now ? "unroll z-20" : i === last ? "z-10" : "invisible"}`} style={{ animationDelay: "1.7s" }}><ResumeThumb resume={x.r} /></div>)}
                <div key={now} className="scan absolute inset-0 z-30 border-b-[5px] border-lime bg-gradient-to-t from-lime/45 to-transparent to-[14%]" style={{ animationDelay: "1.7s" }} />
              </div>
              <div key={`n${now}`}>
                <div className="card absolute -left-1 bottom-[9%] z-40 w-[min(330px,78%)] bg-white p-5 max-sm:bottom-[-5%] max-sm:p-4 max-sm:text-[15px] shadow-[0_30px_50px_-22px_#2a281c80] [transform:translateZ(50px)]">
                  <p className="text-[13px] font-semibold text-soft">You write</p>
                  <p className="wipe mt-1 leading-snug" style={{ animationDelay: ".35s", animationDuration: "1s" }}>{s.rough}</p>
                  <div className="wipe -mx-2 mt-3 rounded-2xl bg-lime px-3 py-2.5" style={{ animationDelay: "1.5s", animationDuration: ".8s" }}><p className="text-[13px] font-semibold">Your resume says</p><p className="mt-0.5 font-semibold leading-snug">{s.line}</p></div>
                </div>
                <div className="absolute -right-2 -top-[3%] z-40 [transform:translateZ(70px)] sm:-right-5"><p className="pop flex items-center gap-2.5 rounded-full bg-ink py-2 pl-2 pr-5 font-semibold text-white shadow-lg" style={{ animationDelay: "3.2s" }}><span className="grid size-9 place-items-center rounded-full bg-lime text-ink"><Check className="size-5" strokeWidth={3} /></span>Score {s.score}</p></div>
                <div className="absolute -right-2 bottom-[5%] z-40 max-sm:hidden [transform:translateZ(40px)] sm:-right-5"><p className="pop flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[15px] font-semibold shadow-lg" style={{ animationDelay: "3.4s" }}><span className="size-4 rounded-full" style={{ background: s.r.design.accent }} />{getTemplate(s.r.design.template).name} design</p></div>
              </div>
            </div>
          </div>
          <div className="mt-7 flex items-center gap-2 max-sm:mt-12">
            <div className="grid flex-1 grid-cols-4 gap-2" role="group" aria-label="Example">
              {SCENES.map((x, i) => <button key={x.from} aria-pressed={i === now} onClick={() => show(i)} className={`rounded-xl px-0.5 py-2.5 text-left text-[13px] max-[359px]:text-[11.5px] font-semibold leading-tight transition-colors first-letter:uppercase sm:px-3 sm:text-sm ${i === now ? "sm:bg-white/80" : "text-soft hover:text-ink"}`}><span className="block first-letter:uppercase">{x.from}</span><span className="mt-2 block h-[3px] overflow-hidden rounded-full bg-ink/15">{i === now && <span className="fill block h-full bg-ink" style={{ animationDuration: "7.5s" }} onAnimationEnd={() => show((now + 1) % SCENES.length)} />}</span></button>)}
            </div>
            <button className="icon-btn motion-reduce:hidden" aria-label={stop ? "Play the example" : "Pause the example"} onClick={() => setStop(!stop)}>{stop ? <Play className="size-[18px]" /> : <Pause className="size-[18px]" />}</button>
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
