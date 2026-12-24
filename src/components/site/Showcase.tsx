"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { SAMPLES, useResumes } from "@/lib/store";
import { designFor, TEMPLATES } from "@/lib/templates";
import { Title, useSeen } from "./Seen";

const DATA = { developer: SAMPLES.developer(), student: SAMPLES.student(), analyst: SAMPLES.analyst() };
/** Every template on one screen: choose a small page and the large one changes. */
export function Showcase() {
  const router = useRouter(), create = useResumes((s) => s.create), [box, seen] = useSeen<HTMLDivElement>("0px 0px -40% 0px");
  const [[now, last], setNow] = useState([0, 0]), [accents, setAccents] = useState<Record<string, string>>({}), [photo, setPhoto] = useState(true), mine = useRef(false);
  const show = (n: number) => setNow(([v, l]) => (n === v ? [v, l] : [n, v]));
  // Turns a few pages by itself, then rests. Stops as soon as you choose one.
  useEffect(() => {
    if (!seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0;
    const t = setInterval(() => { if (mine.current || ++n > 3) return clearInterval(t); show(n); }, 1500);
    return () => clearInterval(t);
  }, [seen]);
  const make = (i: number) => { const t = TEMPLATES[i]; return { id: t.id, name: "", updatedAt: 0, design: { ...designFor(t.id), accent: accents[t.id] ?? t.accent, ...(photo ? {} : { photo: "off" as const }) }, data: DATA[t.who] }; };
  const t = TEMPLATES[now], r = make(now);
  return (
    <div ref={box} className="wrap">
      <div className="mb-[clamp(28px,4vw,56px)] grid items-end gap-x-14 gap-y-5 lg:grid-cols-[1.35fr_1fr]"><Title>{`${TEMPLATES.length} designs, all yours to try`}</Title><p className="max-w-[30em] text-lg leading-relaxed text-soft lg:justify-self-end">Pick a page to see it up close. Every design works with or without your photo.</p></div>
      <div className="panel grid gap-[clamp(20px,3vw,48px)] bg-lilac p-[clamp(16px,3vw,48px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
        <div>
          <div className="paper relative mx-auto max-w-[520px] overflow-hidden rounded-xl">
            {last !== now && <div className="absolute inset-0"><ResumeThumb resume={make(last)} /></div>}
            <div key={now} className={`relative ${last !== now ? "unroll" : ""}`} style={{ animationDuration: ".7s" }}><ResumeThumb resume={r} /></div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          <div aria-live={mine.current ? "polite" : "off"}><h3 className="font-head text-[clamp(30px,3vw,44px)] font-semibold leading-none tracking-[-.025em]">{t.name}</h3><p className="mt-2 text-lg">{t.note}. {t.ats ? "One column." : "Two columns."}</p></div>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="flex gap-2" role="group" aria-label={`${t.name} colours`}>{t.swatches.map((c) => <button key={c} className="swatch !size-9" style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={c === r.design.accent} onClick={() => { mine.current = true; setAccents({ ...accents, [t.id]: c }); }} />)}</div>
            <label className="flex cursor-pointer items-center gap-2.5 font-medium"><input type="checkbox" className="size-5 accent-ink" checked={photo} onChange={(e) => setPhoto(e.target.checked)} />Show photo</label>
          </div>
          <ul className="-mx-1 mt-6 flex snap-x gap-3 overflow-x-auto px-1 py-1.5 [scrollbar-width:none] sm:grid sm:grid-cols-5 lg:gap-3.5">
            {TEMPLATES.map((x, i) => <li key={x.id} className="w-[96px] flex-none snap-start sm:w-auto"><button aria-label={x.name} aria-pressed={i === now} onClick={() => { mine.current = true; show(i); }} className={`block w-full overflow-hidden rounded-lg bg-white transition duration-300 hover:-translate-y-1 ${i === now ? "ring-[3px] ring-ink" : "ring-1 ring-ink/10"}`}><ResumeThumb resume={make(i)} /></button></li>)}
          </ul>
          <div className="mt-auto flex flex-wrap gap-3 pt-7"><button className="btn btn-main btn-lg go" onClick={() => router.push(`/builder/${create({ design: r.design, data: r.data, name: `${t.name} resume` })}`)}>Use {t.name}</button><Link className="btn btn-line btn-lg" href="/templates">Compare them all</Link></div>
        </div>
      </div>
    </div>
  );
}
