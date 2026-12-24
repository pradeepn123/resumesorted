"use client";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, FileText, PenLine, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AiPlace } from "@/components/builder/AiHelp";
import { Canvas } from "@/components/builder/Canvas";
import { Cheer } from "@/components/builder/Cheer";
import { AddSections, BasicsForm, Items, partState, Tips } from "@/components/builder/ContentPanel";
import { ExampleNote } from "@/components/builder/ExampleNote";
import { SaveState } from "@/components/builder/SaveState";
import { usePages } from "@/components/resume/ResumePages";
import { Mark } from "@/components/site/Logo";
import { runChecks } from "@/lib/check";
import { useHydrated } from "@/lib/hydrated";
import { PAGE_W } from "@/lib/paginate";
import { untouched } from "@/lib/sample";
import { useResumes } from "@/lib/store";
import { designFor, getTemplate, TEMPLATES } from "@/lib/templates";
import { type Resume, type ResumeData, type SectionType } from "@/lib/types";

const HELP: Partial<Record<SectionType, [string, string]>> = {
  summary: ["Sum yourself up", "Two or three sentences at the top of the page. This is easier now that the rest is written."],
  experience: ["Where have you worked?", "Start with your latest job. Internships, part-time and freelance work count."],
  education: ["What have you studied?", "Start with your highest or current course."],
  projects: ["What have you built?", "Say what it does and what you did. Two good projects can stand in for a job."],
  skills: ["What are you good at?", "Group related skills together. Six to fifteen is plenty."],
};
/** Asked in this order; the summary comes near the end because it is the hardest to start with. */
const steps = (r: Resume): string[] => ["basics", ...r.data.sections.filter((s) => HELP[s.type] && s.type !== "summary").map((s) => s.type), "summary", "extras"];

export function Wizard({ id }: { id: string }) {
  const ready = useHydrated(), resume = useResumes((s) => s.resumes[id]);
  if (!ready) return <div className="min-h-dvh bg-cream" />;
  if (!resume) return <main className="grid min-h-dvh place-items-center p-6 text-center"><div><h1 className="display text-4xl">This resume is not on this device</h1><p className="mt-3 text-soft">Resumes are saved in the browser where you made them.</p><Link className="btn btn-main mt-6" href="/dashboard">Go to my resumes</Link></div></main>;
  return <Steps resume={resume} />;
}
function Steps({ resume }: { resume: Resume }) {
  const { edit, rename, setDesign, undo, redo } = useResumes(), router = useRouter(), { data, design, id } = resume;
  const past = useResumes((s) => s.history[id]?.past.length ?? 0);
  // The step is in the address, so reloading stays put and the browser's Back button goes one step back.
  const [order] = useState(() => steps(resume)), n = Math.max(0, order.indexOf(useSearchParams().get("step") ?? "")), step = order[n];
  const [page, setPage] = useState(false), [fit, setFit] = useState(0.7);
  const top = useRef<HTMLHeadingElement>(null), form = useRef<HTMLDivElement>(null), desk = useRef<HTMLDivElement>(null), seen = useRef(n);
  const section = data.sections.find((s) => s.type === step), part = step === "basics" ? "basics" : section?.id ?? "";
  const upd = useCallback((fn: (d: ResumeData) => ResumeData) => edit(id, fn), [edit, id]), clear = (fn: (d: ResumeData) => ResumeData) => edit(id, fn, true);
  const extras = data.sections.filter((s) => !order.includes(s.type));
  const ids = (s: string) => (s === "basics" ? [s] : s === "extras" ? extras.map((x) => x.id) : data.sections.filter((x) => x.type === s).map((x) => x.id));
  const example = untouched(data), stateOf = (s: string) => {
    const all = ids(s).map((x) => partState(data, x, example));
    return all.includes("example") ? "example" : all.includes("done") ? "done" : "empty";
  };
  const states = order.map(stateOf), now = states[n], must = states.slice(0, -1), done = must.filter((s) => s === "done").length;
  const label = (s: string) => (s === "basics" ? "Contact" : s === "extras" ? "Extras" : data.sections.find((x) => x.type === s)?.title ?? s);
  const { measurer, count, render } = usePages(resume);
  const tips = now === "done" ? runChecks(resume).checks.filter((c) => !c.ok && c.target === part) : [];

  const to = (i: number) => { setPage(false); if (i !== n) window.history.pushState(null, "", `?step=${order[i]}`); };
  useEffect(() => {
    if (seen.current === n) return;
    seen.current = n; form.current?.scrollTo(0, 0); top.current?.focus({ preventScroll: true });
    const box = desk.current, spot = part && box?.querySelector<HTMLElement>(`[data-section="${part}"]`);
    if (box && spot) box.scrollTo({ top: box.scrollTop + spot.getBoundingClientRect().top - box.getBoundingClientRect().top - 90, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [n, part]);
  useEffect(() => {
    const el = desk.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { if (el.clientWidth) setFit(Math.min(1, (el.clientWidth - (el.clientWidth < 600 ? 24 : 64)) / PAGE_W)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") { e.preventDefault(); (e.shiftKey ? redo : undo)(id); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [id, undo, redo]);

  const next = () => {
    if (step === "basics" && data.basics.name && now === "done" && resume.name === "Untitled resume") rename(id, `${data.basics.name} resume`);
    if (n < order.length - 1) to(n + 1); else router.push(`/builder/${id}`);
  };
  /** Clicking a part of the page opens the step that fills it. */
  const go = (target: string) => { const t = target === "basics" ? target : data.sections.find((s) => s.id === target)?.type ?? "", i = order.indexOf(t); to(i < 0 ? order.length - 1 : i); };
  const flip = (by: number) => { const i = TEMPLATES.findIndex((t) => t.id === design.template), t = TEMPLATES[(i + by + TEMPLATES.length) % TEMPLATES.length]; setDesign(id, { ...designFor(t.id), photo: design.photo, photoAt: undefined, textAt: undefined }); };
  const setItems = (sid: string) => (items: ResumeData["sections"][number]["items"]) => upd((d) => ({ ...d, sections: d.sections.map((s) => (s.id === sid ? { ...s, items } : s)) }));
  const [title, note] = step === "basics" ? ["How can employers reach you?", "Name, email and phone matter most. The rest is optional."] : step === "extras" ? ["Anything else to add?", "Add what helps for this job and skip the rest."] : HELP[step as SectionType] ?? ["", ""];
  const last = n === order.length - 1, t = getTemplate(design.template);
  return (
    <AiPlace value={{ id, back: `/create/${id}?step=${step}` }}>
      <div className="flex h-dvh flex-col bg-cream">
        <header className="flex min-h-[68px] flex-none items-center gap-3 px-4 sm:px-6">
          <Link href="/dashboard" aria-label="Save and go to my resumes" title="Save and go to my resumes" className="group relative flex-none"><Mark className="size-10 transition-opacity group-hover:opacity-0" /><span className="absolute inset-0 grid place-items-center rounded-[11px] bg-ink text-white opacity-0 transition-opacity group-hover:opacity-100"><ArrowLeft className="size-5" /></span></Link>
          <div className="min-w-0 flex-1"><p className="font-head truncate text-lg font-semibold leading-tight">{done === must.length ? "All filled in" : `${done} of ${must.length} parts filled in`}</p><p className="hidden text-sm text-soft sm:block"><SaveState /></p></div>
          <button className="btn btn-sm hover:bg-white disabled:opacity-40" disabled={!past} onClick={() => undo(id)}><Undo2 className="size-[18px]" aria-hidden />Undo</button>
          <Link className="btn btn-line btn-sm max-sm:!hidden" href={`/builder/${id}`}>Open the full editor</Link>
        </header>
        <nav aria-label="Steps" className="flex-none px-4 pb-3 sm:px-6">
          <ol className="flex gap-1.5">{order.map((s, i) => { const on = i === n, st = states[i]; return (
            <li key={s} className="min-w-0 flex-1"><button aria-current={on ? "step" : undefined} aria-label={`${label(s)}${st === "done" ? ", filled in" : ""}`} onClick={() => to(i)} className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-1.5 font-medium transition-colors lg:justify-start ${on ? "bg-ink text-white" : st === "done" ? "bg-lime/60 hover:bg-lime" : "bg-white text-soft hover:text-ink"}`}>
              <span className={`grid size-7 flex-none place-items-center rounded-full text-sm font-semibold tabular-nums ${st === "done" ? "pop bg-lime text-ink" : on ? "bg-white/20" : "bg-sand"}`} aria-hidden>{st === "done" ? <Check className="size-4" strokeWidth={3} /> : i + 1}</span><span className="hidden truncate lg:block">{label(s)}</span>
            </button></li>
          ); })}</ol>
        </nav>
        <div className="flex min-h-0 flex-1 lg:gap-3 lg:pb-3 lg:pr-3">
          <main className={`${page ? "hidden" : "flex"} min-h-0 min-w-0 flex-1 flex-col lg:flex`}>
            <div ref={form} className="min-h-0 flex-1 overflow-y-auto px-4 pb-10 pt-4 sm:px-6 lg:px-10"><div key={step} className="rise mx-auto max-w-[620px]">
              <p className="font-medium text-soft">Step {n + 1} of {order.length}</p>
              <h1 ref={top} tabIndex={-1} className="display mt-1 text-[clamp(30px,3.2vw,44px)] !outline-none">{title}</h1><p className="mb-6 mt-2 text-[17px] text-soft">{note}</p>
              {now === "example" && <ExampleNote edit={clear} data={data} ids={ids(step)} />}
              <Tips tips={tips} />
              {step === "basics" && <BasicsForm b={data.basics} setB={(k) => (v) => upd((d) => ({ ...d, basics: { ...d.basics, [k]: v } }))} />}
              {section && <Items key={section.id} openFirst s={section} job={data.basics.title} set={setItems(section.id)} />}
              {step !== "basics" && step !== "extras" && !section && <p className="card bg-white p-6">This section was deleted. You can add it again in the full editor.</p>}
              {step === "extras" && <div className="space-y-7"><AddSections extrasOnly data={data} edit={upd} onAdd={() => {}} />{extras.map((s) => <section key={s.id}><div className="mb-2 flex items-center justify-between"><h2 className="font-head text-xl font-semibold">{s.title}</h2><button className="tap font-medium text-danger underline" onClick={() => clear((d) => ({ ...d, sections: d.sections.filter((x) => x.id !== s.id) }))}>Remove</button></div><Items s={s} job={data.basics.title} set={setItems(s.id)} /></section>)}</div>}
            </div></div>
          </main>
          <section aria-label="Your resume" className={`${page ? "flex" : "hidden"} min-w-0 flex-1 flex-col overflow-clip bg-sand lg:flex lg:rounded-[28px] xl:flex-[1.15]`}>
            <div className="flex flex-none flex-wrap items-center justify-center gap-x-5 gap-y-1 bg-white px-3 py-2">
              <div className="flex items-center" role="group" aria-label="Template"><button className="icon-btn" aria-label="Previous template" title="Previous template" onClick={() => flip(-1)}><ChevronLeft className="size-5" /></button><span className="font-head min-w-[118px] text-center text-lg font-semibold" aria-live="polite">{t.name}</span><button className="icon-btn" aria-label="Next template" title="Next template" onClick={() => flip(1)}><ChevronRight className="size-5" /></button></div>
              <div className="flex items-center gap-2" role="group" aria-label="Colour">{t.swatches.map((c) => <button key={c} className="swatch !size-7" style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={c === design.accent} onClick={() => setDesign(id, { accent: c })} />)}</div>
              <span className="text-[15px] text-soft">{count === 1 ? "1 page" : `${count} pages`}</span>
            </div>
            <div ref={desk} className="min-h-0 flex-1 overflow-auto px-3 pb-10 pt-6"><Canvas resume={resume} pages={render(part || undefined)} scale={fit} set={(d) => setDesign(id, d)} edit={clear} go={go} /></div>
          </section>
        </div>
        <div className="flex flex-none items-center justify-between gap-2 border-t border-line bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          {n ? <button className="btn btn-line max-[379px]:!px-3.5" onClick={() => to(n - 1)}>Back</button> : <Link className="btn btn-line max-[379px]:!px-3.5" href="/dashboard">Leave</Link>}
          <button className="btn hover:bg-cream max-[379px]:!px-2.5 lg:!hidden" onClick={() => setPage(!page)}>{page ? <PenLine className="size-[18px] max-[379px]:hidden" aria-hidden /> : <FileText className="size-[18px] max-[379px]:hidden" aria-hidden />}{page ? "Edit" : "Preview"}</button>
          <p className="hidden text-[15px] text-soft lg:block">You can also click any text on the page and type.</p>
          <button className="btn btn-main go max-sm:!gap-2.5 max-sm:!pl-[18px] max-[379px]:!gap-2 max-[379px]:!pl-4" onClick={next}>{last ? <><span className="max-sm:hidden">See my resume</span><span className="sm:hidden">Finish</span></> : <><span className="max-sm:hidden">{now === "empty" ? "Skip to" : "Next:"} {label(order[n + 1])}</span><span className="sm:hidden">{now === "empty" ? "Skip" : "Next"}</span></>}</button>
        </div>
        <Cheer when={done === must.length} />
        {measurer}
      </div>
    </AiPlace>
  );
}
