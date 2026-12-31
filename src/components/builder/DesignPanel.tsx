"use client";
import { Check, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { day, inTemplate } from "@/components/download/access";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { PLANS } from "@/lib/plans";
import { useResumes } from "@/lib/store";
import { designFor, FONTS, getTemplate, PHOTO_SHAPES, photoShape, STYLES, TEMPLATES, type Style } from "@/lib/templates";
import type { Design, FontId, PhotoShape, Resume } from "@/lib/types";
import { ArrangePanel, type Tools } from "./Arrange";
import { PhotoField } from "./PhotoField";

const Range = ({ label, value, min, max, set }: { label: string; value: number; min: number; max: number; set: (n: number) => void }) => (
  <label className="block"><span className="flex justify-between font-semibold">{label}<span className="font-normal tabular-nums text-soft">{Math.round(value * 100)}%</span></span><input type="range" className="mt-1 h-8 w-full accent-ink" min={min} max={max} step={0.05} value={value} onChange={(e) => set(Number(e.target.value))} /></label>
);
type Props = { resume: Resume; set: (d: Partial<Design>) => void };
const H = ({ children }: { children: string }) => <h3 className="font-head mb-3 text-xl font-semibold tracking-[-.02em]">{children}</h3>;

/** `only`: the templates a used-up plan covers for this resume. The others then open as a copy, paid for by itself. `all`: every place in the bigger plan is used. */
export function TemplatePanel({ resume, set, only, until, all, letter }: Props & { only: string[] | null; until: number; all: boolean; letter?: boolean }) {
  const router = useRouter(), create = useResumes((s) => s.create), box = useRef<HTMLDialogElement>(null), [want, setWant] = useState("");
  const { design } = resume, [style, setStyle] = useState<Style | "All">("All"), late = useDeferredValue(resume);
  const thumbs = useMemo(() => TEMPLATES.filter((x) => style === "All" || x.styles.includes(style)).map((x) => ({ x, r: { ...late, design: x.id === late.design.template ? late.design : { ...designFor(x.id), photo: late.design.photo, align: late.design.align } } })), [late, style]);
  return (
    <>
      <div className="mb-5 flex flex-wrap gap-1.5" role="group" aria-label="Kind of template">{(["All", ...STYLES] as const).map((s) => <button key={s} aria-pressed={style === s} onClick={() => setStyle(s)} className={`min-h-10 rounded-full px-3.5 text-[15px] font-medium transition-colors ${style === s ? "bg-ink text-white" : "bg-white hover:bg-sand"}`}>{s}</button>)}</div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-5">
        {thumbs.map(({ x, r }) => { const on = x.id === design.template, locked = only !== null && !on && !only.includes(x.id); return (
          <button key={x.id} data-template={x.id} aria-pressed={on} className="group min-w-0 text-left" onClick={() => { if (on) return; if (locked) { setWant(x.id); box.current?.showModal(); } else set(inTemplate(x.id, design)); }}>
            <span className={`relative block overflow-hidden rounded-xl transition duration-300 ${on ? "ring-[3px] ring-ink" : "ring-1 ring-ink/10 group-hover:-translate-y-1 group-hover:shadow-xl"}`}><ResumeThumb resume={r} letter={letter} />{locked && <span className="absolute inset-0 grid place-items-center bg-white/60"><span className="grid size-10 place-items-center rounded-full bg-ink text-white"><Lock className="size-[18px]" aria-label="Locked" /></span></span>}{on && <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-lime text-ink"><Check className="size-4" strokeWidth={3} aria-hidden /></span>}</span>
            <span className="mt-2 block font-semibold">{x.name}</span><span className="block text-sm text-soft">{letter ? x.note : x.ats ? "One column" : "Two columns"}</span>
          </button>
        ); })}
      </div>
      <dialog ref={box} aria-labelledby="lock-title" className="card m-auto w-[min(440px,calc(100vw-32px))] bg-white p-6 text-ink backdrop:bg-ink/50 sm:p-7">
        {only && want && <>
          <h2 id="lock-title" className="font-head text-2xl font-semibold tracking-[-.02em]">{getTemplate(want).name} is not in your plan</h2>
          <p className="mt-3">{all ? `You have used all ${PLANS.pass.templates} templates in your plan.` : "You have used the 1 template in your plan."} This resume stays in {only.map((t) => getTemplate(t).name).join(", ")} until {day(until)}. You can still edit its text, colours and font.</p>
          <p className="mt-3">Want it in {getTemplate(want).name} too? Make a copy. You pay for the copy when you download it.</p>
          <div className="mt-6 flex flex-wrap gap-2"><button className="btn btn-main" onClick={() => router.push(`/${letter ? "letter" : "builder"}/${create({ data: structuredClone(resume.data), design: { ...design, ...inTemplate(want, design) }, name: `${resume.name} in ${getTemplate(want).name}` })}`)}>Make a copy</button><button className="btn btn-line" onClick={() => box.current?.close()}>Keep {getTemplate(design.template).name}</button></div>
        </>}
      </dialog>
    </>
  );
}
export function StylePanel({ resume, set, edit, setPhoto }: Tools & { setPhoto: (v: string) => void }) {
  const { design } = resume, t = getTemplate(design.template), box = "card bg-white p-5";
  return (
    <div className="space-y-4">
      <section className={box}><H>Photo</H>
        <PhotoField value={resume.data.basics.photo} onChange={setPhoto} />
        {resume.data.basics.photo && <div className="mt-3 grid grid-cols-4 gap-1.5 sm:gap-2" role="group" aria-label="Photo shape">{(Object.keys(PHOTO_SHAPES) as PhotoShape[]).map((k) => <button key={k} aria-pressed={photoShape(design) === k} onClick={() => set({ photo: k })} className={`flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] text-[13px] font-medium sm:text-sm ${photoShape(design) === k ? "border-ink bg-wash" : "border-line hover:border-ink"}`}><span className={`size-7 ${k === "off" ? "rounded-md border-2 border-dashed border-soft" : `bg-ink ${k === "circle" ? "rounded-full" : k === "rounded" ? "rounded-lg" : ""}`}`} aria-hidden />{PHOTO_SHAPES[k]}</button>)}</div>}
      </section>
      <section className={box}><H>Position</H><ArrangePanel resume={resume} set={set} edit={edit} /></section>
      <section className={box}><H>Colour</H>
        <div className="flex flex-wrap items-center gap-3">
          {t.swatches.map((c) => <button key={c} className="swatch !size-11" style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={c === design.accent} onClick={() => set({ accent: c })} />)}
          <label className="flex items-center gap-2 pl-1 font-medium"><input type="color" className="h-10 w-12 cursor-pointer" value={design.accent} onChange={(e) => set({ accent: e.target.value })} />Any colour</label>
        </div>
      </section>
      <section className={box}><H>Font</H>
        <div className="grid grid-cols-2 gap-2">{(Object.keys(FONTS) as FontId[]).map((f) => <button key={f} aria-pressed={f === design.font} onClick={() => set({ font: f })} style={{ fontFamily: FONTS[f].css }} className={`min-h-12 rounded-xl border-[1.5px] px-3.5 text-left text-[17px] ${f === design.font ? "border-ink bg-wash" : "border-line hover:border-ink"}`}>{FONTS[f].name}</button>)}</div>
      </section>
      <section className={`${box} space-y-4`}><H>Size and spacing</H>
        <Range label="Text size" value={design.scale} min={0.8} max={1.25} set={(scale) => set({ scale })} />
        <Range label="Spacing" value={design.spacing} min={0.5} max={1.7} set={(spacing) => set({ spacing })} />
      </section>
    </div>
  );
}
