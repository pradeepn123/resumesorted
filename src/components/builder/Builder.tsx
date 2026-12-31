"use client";
import { ArrowLeft, Download, FileText, Gauge, LayoutTemplate, Mail, Minus, Palette, PenLine, Plus, Redo2, Undo2, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ResumeThumb, usePages } from "@/components/resume/ResumePages";
import { runChecks } from "@/lib/check";
import { useSession } from "@/lib/auth-client";
import { exampleParts, SAMPLE_NAMES, untouched, type Who } from "@/lib/sample";
import { useSync } from "@/lib/sync";
import { useHydrated } from "@/lib/hydrated";
import { PAGE_H, PAGE_W } from "@/lib/paginate";
import { SAMPLES, useResumes, useSaveError } from "@/lib/store";
import type { Design, Resume, ResumeData } from "@/lib/types";
import { Mark } from "@/components/site/Logo";
import { Away, useAway } from "@/components/auth/Away";
import { AiPlace } from "./AiHelp";
import { CheckPanel } from "./CheckPanel";
import { Canvas, StyleBar } from "./Canvas";
import { Cheer, Ring } from "./Cheer";
import { ContentPanel, partState } from "./ContentPanel";
import { StylePanel, TemplatePanel } from "./DesignPanel";
import { ExampleNote } from "./ExampleNote";
import { SaveState } from "./SaveState";
import { isRealName, sameName } from "@/lib/names";
import { JOBS_ON } from "@/lib/site";
import { PLANS } from "@/lib/plans";
import { inTemplate, useUnlocked } from "@/components/download/access";
import { getTemplate } from "@/lib/templates";

export function Builder({ id }: { id: string }) {
  const ready = useHydrated();
  const resume = useResumes((s) => s.resumes[id]);
  const { data: session } = useSession(), access = useUnlocked(id, resume?.design.template ?? "", session?.user.id), away = useAway();
  if (!ready) return <div className="min-h-screen bg-wash" />;
  if (away) return <main className="min-h-screen bg-wash"><Away /></main>;
  if (!resume) return (
    <main className="grid min-h-screen place-items-center bg-wash p-6 text-center"><div><h1 className="display text-4xl">This resume is not on this device</h1><p className="mb-6 mt-3 text-soft">Resumes are saved in the browser where you made them.</p><Link className="btn btn-main" href="/dashboard">Go to my resumes</Link></div></main>
  );
  return <Editor resume={resume} access={access} />;
}

type Tab = "write" | "templates" | "style" | "score";
const TABS = [["write", "Write", PenLine], ["templates", "Templates", LayoutTemplate], ["style", "Style", Palette], ["score", "Score", Gauge]] as const;
const TITLES: Record<Exclude<Tab, "write">, [string, string]> = { templates: ["Templates", "Try any of them. Your words stay the same."], style: ["Style", "Make it look like you."], score: ["Score", "See what to improve before you apply."] };
function Editor({ resume, access }: { resume: Resume; access: ReturnType<typeof useUnlocked> }) {
  const { id } = resume;
  const { edit: change, setDesign, rename, undo, redo } = useResumes();
  const edit = useCallback((fn: (d: ResumeData) => ResumeData) => change(id, fn), [change, id]), editOnPage = useCallback((fn: (d: ResumeData) => ResumeData) => change(id, fn, true), [change, id]);
  const hist = useResumes((s) => s.history[id]);
  const saveError = useSaveError((s) => s.failed);
  const sync = useSync(), canSave = access.unlocked === true;
  const name = resume.data.basics.name, wrongName = access.name !== null && !sameName(access.name, name);
  const query = useSearchParams(), byAi = query.get("ai") === "1", imported = byAi || query.get("imported") === "1";
  const [notice, setNotice] = useState(imported);
  const [tab, setTab] = useState<Tab>(query.get("tab") === "score" ? "score" : query.get("tab") === "templates" ? "templates" : "write"), [open, setOpen] = useState(""), [view, setView] = useState<"edit" | "preview">("edit");
  const [zoom, setZoom] = useState(0), [fit, setFit] = useState(0.7);
  const panel = useRef<HTMLDivElement>(null), desk = useRef<HTMLDivElement>(null);
  const { measurer, count, render } = usePages(resume);
  const scale = zoom || fit;
  // Tightens the gaps first, then the text, one step per measurement, until it fits or gets too small to read.
  const [squeeze, setSqueeze] = useState<"off" | "on" | "full">("off"), { scale: textSize, spacing } = resume.design;
  useEffect(() => {
    if (squeeze !== "on") return;
    const t = setTimeout(() => {
      if (count <= 1) setSqueeze("off");
      else if (spacing > 0.61) setDesign(id, { spacing: Math.max(0.6, Math.round((spacing - 0.08) * 100) / 100) });
      else if (textSize > 0.851) setDesign(id, { scale: Math.max(0.85, Math.round((textSize - 0.03) * 100) / 100) });
      else setSqueeze("full");
    }, 90);
    return () => clearTimeout(t);
  }, [squeeze, count, spacing, textSize, id, setDesign]);

  useEffect(() => {
    const el = desk.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { if (el.clientWidth) setFit(Math.min(1, (el.clientWidth - (el.clientWidth < 600 ? 24 : 72)) / PAGE_W)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // The browser uses the page title as the PDF file name.
  useEffect(() => { document.title = resume.name || "Resume"; }, [resume.name]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z") return;
      e.preventDefault(); (e.shiftKey ? redo : undo)(id);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [id, undo, redo]);

  const show = useCallback((part: string) => { setTab("write"); setOpen(part); panel.current?.scrollTo({ top: 0 }); }, []);
  const go = useCallback((target: string) => {
    setView("edit");
    if (target === "design") { setTab("templates"); panel.current?.scrollTo({ top: 0 }); } else show(target === "add" ? "" : target);
  }, [show]);
  const pick = (t: Tab) => { setView("edit"); setTab(t); if (t === "write") setOpen(""); panel.current?.scrollTo({ top: 0 }); };
  const blank = !resume.data.basics.email && !resume.data.sections.some((s) => s.items.some((i) => i.title || i.text));
  const fill = (k: Who) => edit((d) => { const s = SAMPLES[k](); return { ...d, ...s, basics: { ...s.basics, name: d.basics.name || s.basics.name, title: d.basics.title || s.basics.title } }; });
  const example = exampleParts(resume.data);
  const { score, checks } = runChecks(resume);
  const fresh = untouched(resume.data), parts = ["basics", ...resume.data.sections.filter((x) => x.visible).map((x) => x.id)], ready = parts.filter((x) => partState(resume.data, x, fresh) === "done").length;
  const pages = render(tab === "write" ? open : undefined), style = (d: Partial<Design>) => setDesign(id, d);
  const tabButton = "flex flex-col items-center justify-center gap-1 rounded-2xl text-[13px] font-semibold max-[359px]:text-[11.5px] transition-colors";
  return (
    <div className="flex h-dvh flex-col bg-cream">
      <header className="flex min-h-[68px] flex-none items-center gap-2 px-3 sm:px-4">
        <Link href="/dashboard" aria-label="My resumes" title="My resumes" className="group relative flex-none"><Mark className="size-10 transition-opacity group-hover:opacity-0" /><span className="absolute inset-0 grid place-items-center rounded-[11px] bg-ink text-white opacity-0 transition-opacity group-hover:opacity-100"><ArrowLeft className="size-5" /></span></Link>
        <div className="min-w-0 flex-1 sm:flex-none"><input aria-label="Resume name" className="font-head block w-full min-w-0 truncate rounded-lg bg-transparent px-2 py-0.5 text-lg font-semibold hover:bg-white focus:bg-white sm:w-[300px]" value={resume.name} onChange={(e) => rename(id, e.target.value)} /><p className="hidden px-2 text-sm text-soft lg:block"><SaveState /></p></div>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <button className="icon-btn" aria-label="Undo" title="Undo" disabled={!hist?.past.length} onClick={() => undo(id)}><Undo2 className="size-5" /></button>
          <button className="icon-btn max-[379px]:!hidden" aria-label="Redo" title="Redo" disabled={!hist?.future.length} onClick={() => redo(id)}><Redo2 className="size-5" /></button>
          <button className="hidden items-center gap-2.5 rounded-full bg-white py-1 pl-1 pr-4 font-semibold hover:bg-sand sm:flex" onClick={() => pick("score")}><Ring value={score} />Score {score}</button>
          <Link className="btn btn-sm !hidden bg-white hover:bg-sand xl:!inline-flex" href={`/letter/${id}`}><Mail className="size-[18px]" />Cover letter</Link>
          <Link className="btn btn-main btn-sm" href={`/download/${id}`}><Download className="size-[18px] max-sm:hidden" />Download</Link>
        </div>
      </header>
      {sync.state === "error" && <p role="alert" className="flex-none bg-[#fff0d6] px-5 py-2.5">{sync.message}</p>}
      {access.only && !access.open && <div role="status" className="flex flex-none flex-wrap items-center gap-x-4 gap-y-2 bg-lilac px-5 py-2.5"><p>Your plan covers this resume in {access.only.map((t) => getTemplate(t).name).join(", ")}, not in {getTemplate(resume.design.template).name}.</p><button className="font-semibold underline" onClick={() => style(inTemplate(access.only![0], resume.design))}>Change it back</button></div>}
      {saveError && <p role="alert" className="flex-none bg-[#fbe6e4] px-5 py-2.5 font-medium text-danger">This browser is out of storage, so your latest changes are not saved. Download a copy now, then delete old resumes.</p>}
      <div className="flex min-h-0 flex-1 lg:gap-3 lg:pb-3 lg:pr-3">
        <nav aria-label="Editor tools" className="hidden w-[92px] flex-none flex-col gap-1.5 pl-3 lg:flex">
          {TABS.map(([k, l, Icon]) => <button key={k} aria-current={tab === k ? "page" : undefined} onClick={() => pick(k)} className={`${tabButton} min-h-[72px] ${tab === k ? "bg-ink text-white" : "text-soft hover:bg-white hover:text-ink"}`}><Icon className={`size-[22px] ${tab === k ? "text-lime" : ""}`} aria-hidden />{l}</button>)}
        </nav>
        <div ref={panel} className={`${view === "edit" ? "block" : "hidden"} min-h-0 w-full min-w-0 overflow-y-auto px-4 pb-6 pt-3 sm:px-6 lg:block lg:w-[430px] lg:flex-none`}>
          {(tab === "templates" || tab === "style") && <div className="sticky -top-3 z-20 -mx-4 -mt-3 mb-5 h-[210px] overflow-hidden bg-sand px-4 pt-4 sm:-mx-6 lg:hidden"><div className="paper mx-auto w-[260px] overflow-hidden rounded-t-lg"><ResumeThumb resume={resume} /></div></div>}
          {tab === "write" && <>
            {open === "" && <div className="mb-5"><h1 className="font-head text-3xl font-semibold tracking-[-.025em]">{ready === parts.length ? "All filled in" : ready ? "Keep going" : "Let’s make it yours"}</h1><p className="mt-1 text-soft">{ready} of {parts.length} parts filled in<span className="hidden lg:inline">. You can also click any text on the page and type, or drag the photo and sections to move them.</span></p><div className="mt-3 h-2.5 overflow-hidden rounded-full bg-sand" aria-hidden><div className="h-full origin-left rounded-full bg-ink transition-transform duration-500" style={{ transform: `scaleX(${ready / parts.length})` }} /></div></div>}
            {notice && <div role="status" className="mb-4 flex gap-3 rounded-2xl bg-lime/60 px-4 py-3.5"><p className="flex-1">{byAi ? <><b>Your first draft is ready.</b> Check every line, fill in the [blanks], and remove anything that is not true.</> : <><b>Your file is in.</b> Read through each section. Lines from unusual layouts sometimes land in the wrong place.</>}</p><button className="icon-btn" aria-label="Dismiss" onClick={() => setNotice(false)}><X className="size-5" /></button></div>}
            {open === "" && example.size > 0 && <ExampleNote edit={edit} />}
            {blank && open === "" && <div className="mb-4 rounded-2xl bg-lilac/60 px-4 py-3.5"><b>Rather not start from an empty page?</b><p>Load an example and replace it with your own.</p><div className="mt-3 flex flex-wrap gap-2">{(Object.keys(SAMPLE_NAMES) as Who[]).map((k) => <button key={k} className="btn btn-sm bg-white" onClick={() => fill(k)}>{SAMPLE_NAMES[k]}</button>)}</div></div>}
            <AiPlace value={{ id, back: `/builder/${id}` }}><ContentPanel data={resume.data} edit={edit} open={open} setOpen={show} example={fresh} tips={checks.filter((c) => !c.ok && c.target === open)} finish={() => pick("score")} fixedName={access.name} /></AiPlace>
          </>}
          {tab !== "write" && <div className="mb-5"><h1 className="font-head text-3xl font-semibold tracking-[-.025em]">{TITLES[tab][0]}</h1><p className="mt-1 text-soft">{TITLES[tab][1]}</p></div>}
          {tab === "templates" && <TemplatePanel resume={resume} set={style} only={access.only} until={access.only ? Math.max(...Object.values(access.templates)) : 0} all={access.pass !== null} />}
          {tab === "style" && <>{count > 1 && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-lime p-4"><p className="font-semibold" role="status">{squeeze === "full" ? `Still ${count} pages. Shorten or hide a section.` : `Your resume is ${count} pages`}</p><button className="btn btn-main btn-sm" onClick={() => setSqueeze("on")}>Fit to one page</button></div>}<StylePanel resume={resume} set={style} edit={editOnPage} setPhoto={(photo) => edit((d) => ({ ...d, basics: { ...d.basics, photo } }))} /></>}
          {tab === "score" && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-lilac/60 px-4 py-3.5"><p><b className="block">Finished editing?</b>{access.open ? "Download it as PDF or Word." : canSave ? (access.pass?.left ? `You have ${access.pass.left} ${access.pass.left === 1 ? "template" : "templates"} left.` : "Your payment is in. Choose your template, then download it.") : `Download it from ₹${PLANS.single.price}.`}</p><Link className="btn btn-main btn-sm" href={`/download/${id}`}><Download className="size-[18px]" />{canSave ? "Download" : "See the plans"}</Link><p className="flex w-full flex-wrap gap-x-6 gap-y-2"><Link className="font-semibold underline" href={`/letter/${id}`}>{resume.data.letter ? "Edit the cover letter" : "Write a cover letter"}</Link>{JOBS_ON && <Link className="font-semibold underline" href={`/jobs?resume=${id}`}>Find jobs that fit this resume</Link>}</p></div>}
          {tab === "score" && <CheckPanel resume={resume} go={go} example={example.size > 0} edit={editOnPage} />}
        </div>
        <div className={`${view === "preview" ? "flex" : "hidden"} relative min-w-0 flex-1 flex-col overflow-clip bg-sand lg:flex lg:rounded-[28px]`}>
          <StyleBar design={resume.design} set={style} pages={count} fit={() => setSqueeze("on")} tooLong={squeeze === "full"} />
          <div ref={desk} className="min-h-0 flex-1 overflow-auto px-3 pb-20 pt-5 lg:pb-10 lg:pt-7"><Canvas resume={resume} pages={pages} scale={scale} set={style} edit={editOnPage} go={go} /></div>
          <div className="paper absolute bottom-3 right-3 flex items-center rounded-full px-1.5 py-1 lg:bottom-4 lg:right-4">
            <button className="icon-btn !rounded-full" aria-label="Zoom out" onClick={() => setZoom(Math.max(0.3, scale - 0.15))}><Minus className="size-4" /></button>
            <button className="min-h-10 min-w-14 text-center text-[15px] font-medium tabular-nums" title="Fit to width" onClick={() => setZoom(0)}>{Math.round(scale * 100)}%</button>
            <button className="icon-btn !rounded-full" aria-label="Zoom in" onClick={() => setZoom(Math.min(1.8, scale + 0.15))}><Plus className="size-4" /></button>
            <button className="hidden rounded-full px-3 py-1.5 text-[15px] font-medium hover:bg-cream lg:block" onClick={() => setZoom(Math.max(0.3, ((desk.current?.clientHeight ?? 800) - 120) / PAGE_H))}>Whole page</button>
          </div>
        </div>
      </div>
      <nav aria-label="Editor tools" className="grid flex-none grid-cols-5 gap-1 border-t border-line bg-white px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 lg:hidden">
        {TABS.map(([k, l, Icon]) => { const on = view === "edit" && tab === k; return <button key={k} aria-current={on ? "page" : undefined} onClick={() => pick(k)} className={`${tabButton} min-h-14 ${on ? "bg-ink text-white" : "text-soft"}`}><Icon className={`size-5 ${on ? "text-lime" : ""}`} aria-hidden />{l}</button>; })}
        <button aria-current={view === "preview" ? "page" : undefined} onClick={() => setView("preview")} className={`${tabButton} min-h-14 ${view === "preview" ? "bg-ink text-white" : "text-soft"}`}><FileText className={`size-5 ${view === "preview" ? "text-lime" : ""}`} aria-hidden />Page</button>
      </nav>
      <Cheer when={ready === parts.length} />
      {measurer}
      {createPortal(<div id="print-root">{access.open && !wrongName && (access.name !== null || !isRealName(name)) ? render() : <p style={{ padding: "30mm", fontSize: 20 }}>To print or save this resume, choose Download in the editor first.</p>}</div>, document.body)}
    </div>
  );
}
