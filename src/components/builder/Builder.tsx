"use client";
import { ArrowLeft, Download, FileText, Gauge, LayoutTemplate, Minus, Palette, PenLine, Plus, Redo2, Undo2, X } from "lucide-react";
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
import { REWARDS } from "@/lib/rewards";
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
import { PLANS } from "@/lib/plans";
import { day, Unlock, useUnlocked } from "./Unlock";

export function Builder({ id }: { id: string }) {
  const ready = useHydrated();
  const resume = useResumes((s) => s.resumes[id]);
  const { data: session } = useSession(), access = useUnlocked(id, session?.user.id), away = useAway();
  if (!ready) return <div className="min-h-screen bg-wash" />;
  if (away) return <main className="min-h-screen bg-wash"><Away /></main>;
  if (!resume) return (
    <main className="grid min-h-screen place-items-center bg-wash p-6 text-center"><div><h1 className="display text-4xl">This resume is not on this device</h1><p className="mb-6 mt-3 text-soft">Resumes are saved in the browser where you made them.</p><Link className="btn btn-main" href="/dashboard">Go to my resumes</Link></div></main>
  );
  return <Editor resume={resume} access={access} loggedIn={Boolean(session)} />;
}

const BLANK_IN_TEXT = /\[(?:number|amount|what|main|feature|technology|project|type|area|role|year|subject|page|field|system|old|new)[^\]]*\]/i;
type Tab = "write" | "templates" | "style" | "score";
const TABS = [["write", "Write", PenLine], ["templates", "Templates", LayoutTemplate], ["style", "Style", Palette], ["score", "Score", Gauge]] as const;
const TITLES: Record<Exclude<Tab, "write">, [string, string]> = { templates: ["Templates", "Try any of them. Your words stay the same."], style: ["Style", "Make it look like you."], score: ["Score", "See what to improve before you apply."] };
function Editor({ resume, access, loggedIn }: { resume: Resume; access: ReturnType<typeof useUnlocked>; loggedIn: boolean }) {
  const { id } = resume;
  const { edit: change, setDesign, rename, undo, redo } = useResumes();
  const edit = useCallback((fn: (d: ResumeData) => ResumeData) => change(id, fn), [change, id]), editOnPage = useCallback((fn: (d: ResumeData) => ResumeData) => change(id, fn, true), [change, id]);
  const hist = useResumes((s) => s.history[id]);
  const saveError = useSaveError((s) => s.failed);
  const sync = useSync(), canSave = access.unlocked === true;
  const query = useSearchParams(), byAi = query.get("ai") === "1", imported = byAi || query.get("imported") === "1";
  const [notice, setNotice] = useState(imported);
  const [tab, setTab] = useState<Tab>(query.get("tab") === "score" ? "score" : "write"), [open, setOpen] = useState(""), [view, setView] = useState<"edit" | "preview">("edit");
  const [zoom, setZoom] = useState(0), [fit, setFit] = useState(0.7), [menu, setMenu] = useState(false), [error, setError] = useState("");
  const panel = useRef<HTMLDivElement>(null), desk = useRef<HTMLDivElement>(null), menuRef = useRef<HTMLDivElement>(null);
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
      if (e.key === "Escape") setMenu(false);
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z") return;
      e.preventDefault(); (e.shiftKey ? redo : undo)(id);
    };
    const click = (e: PointerEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); };
    window.addEventListener("keydown", key); window.addEventListener("pointerdown", click);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("pointerdown", click); };
  }, [id, undo, redo]);

  const show = useCallback((part: string) => { setTab("write"); setOpen(part); panel.current?.scrollTo({ top: 0 }); }, []);
  const go = useCallback((target: string) => {
    setView("edit");
    if (target === "design") { setTab("templates"); panel.current?.scrollTo({ top: 0 }); } else show(target === "add" ? "" : target);
  }, [show]);
  const pick = (t: Tab) => { setView("edit"); setTab(t); if (t === "write") setOpen(""); panel.current?.scrollTo({ top: 0 }); };
  const pdf = async () => {
    setMenu(false); setError("");
    try { await access.take(); } catch (e) { if (e instanceof TypeError) setError("The site could not be reached. Try again."); else setMenu(true); return; }
    setTimeout(() => window.print(), 50);
  };
  const word = async () => {
    setMenu(false); setError("");
    try {
      const res = await fetch("/api/export/docx", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(resume) });
      // Not paid for, or the plan has ended: show the payment options.
      if (res.status === 402) { await access.check(); setMenu(true); return; }
      if (!res.ok) throw new Error("export");
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a"); a.href = url; a.download = `${resume.name || "Resume"}.docx`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      void access.check();
    } catch { setError("The Word file could not be made. Try again."); }
  };
  const blank = !resume.data.basics.email && !resume.data.sections.some((s) => s.items.some((i) => i.title || i.text));
  const fill = (k: Who) => edit((d) => { const s = SAMPLES[k](); return { ...s, basics: { ...s.basics, name: d.basics.name || s.basics.name, title: d.basics.title || s.basics.title } }; });
  const example = exampleParts(resume.data);
  const { score, checks } = runChecks(resume);
  const blanks = checks.some((c) => c.id === "blanks" && !c.ok) && JSON.stringify(resume.data.sections).match(BLANK_IN_TEXT);
  const fresh = untouched(resume.data), parts = ["basics", ...resume.data.sections.filter((x) => x.visible).map((x) => x.id)], ready = parts.filter((x) => partState(resume.data, x, fresh) === "done").length;
  const pages = render(tab === "write" ? open : undefined), style = (d: Partial<Design>) => setDesign(id, d);
  const tabButton = "flex flex-col items-center justify-center gap-1 rounded-2xl text-[13px] font-semibold transition-colors";
  return (
    <div className="flex h-dvh flex-col bg-cream">
      <header className="flex min-h-[68px] flex-none items-center gap-2 px-3 sm:px-4">
        <Link href="/dashboard" aria-label="My resumes" title="My resumes" className="group relative flex-none"><Mark className="size-10 transition-opacity group-hover:opacity-0" /><span className="absolute inset-0 grid place-items-center rounded-[11px] bg-ink text-white opacity-0 transition-opacity group-hover:opacity-100"><ArrowLeft className="size-5" /></span></Link>
        <div className="min-w-0 flex-1 sm:flex-none"><input aria-label="Resume name" className="font-head block w-full min-w-0 truncate rounded-lg bg-transparent px-2 py-0.5 text-lg font-semibold hover:bg-white focus:bg-white sm:w-[300px]" value={resume.name} onChange={(e) => rename(id, e.target.value)} /><p className="hidden px-2 text-sm text-soft lg:block"><SaveState /></p></div>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <button className="icon-btn" aria-label="Undo" title="Undo" disabled={!hist?.past.length} onClick={() => undo(id)}><Undo2 className="size-5" /></button>
          <button className="icon-btn max-sm:!hidden" aria-label="Redo" title="Redo" disabled={!hist?.future.length} onClick={() => redo(id)}><Redo2 className="size-5" /></button>
          <button className="hidden items-center gap-2.5 rounded-full bg-white py-1 pl-1 pr-4 font-semibold hover:bg-sand sm:flex" onClick={() => pick("score")}><Ring value={score} />Score {score}</button>
          <div className="relative" ref={menuRef}>
            <button className="btn btn-main btn-sm" aria-expanded={menu} onClick={() => setMenu(!menu)}><Download className="size-[18px]" />Download</button>
            {menu && !canSave && <div className="paper absolute right-0 top-[calc(100%+8px)] z-30 max-h-[80dvh] w-[330px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-xl border border-line">{access.unlocked === null ? <p className="p-5">One moment</p> : <Unlock resumeId={id} loggedIn={loggedIn} status={access} onPaid={access.check} />}</div>}
            {menu && canSave && (
              <div className="paper absolute right-0 top-[calc(100%+8px)] z-30 w-[290px] overflow-hidden rounded-lg border border-line">
                {example.size > 0 && <p className="bg-[#fff0d6] px-4 py-3 text-[15px]">Some example text is still in this resume. Replace it before you send this.</p>}
                {blanks && <p className="bg-[#fff0d6] px-4 py-3 text-[15px]">Some phrases still have blanks like [number]. Fill them in before you send this.</p>}
                {access.until && <p className="border-b border-line bg-mint/60 px-4 py-3 text-[15px]">Download this resume as often as you like until {day(access.until)}.</p>}
                {!access.open && access.pass && <p className="border-b border-line bg-lime/50 px-4 py-3 text-[15px]">This uses 1 of the {access.pass.left} downloads you have left. After that, you can download this resume again free until {day(access.pass.until)}.</p>}
                <button className="block w-full px-4 py-3 text-left hover:bg-wash" onClick={pdf}><b className="block">PDF</b><span className="text-[15px] text-soft">Looks exactly like the page. In the print window, choose Save as PDF.</span></button>
                <button className="block w-full border-t border-line px-4 py-3 text-left hover:bg-wash" onClick={word}><b className="block">Word (.docx)</b><span className="text-[15px] text-soft">Same text in a simple layout you can edit.</span></button>
                <Link href="/invite" className="block border-t border-line bg-lilac/50 px-4 py-3 hover:bg-lilac"><b className="block">Invite friends</b><span className="text-[15px]">{REWARDS.perFriend}% off your next payment for each one who joins.</span></Link>
              </div>
            )}
          </div>
        </div>
      </header>
      {sync.state === "error" && <p role="alert" className="flex-none bg-[#fff0d6] px-5 py-2.5">{sync.message}</p>}
      {(saveError || error) && <p role="alert" className="flex-none bg-[#fbe6e4] px-5 py-2.5 font-medium text-danger">{error || "This browser is out of storage, so your latest changes are not saved. Download a copy now, then delete old resumes."}</p>}
      <div className="flex min-h-0 flex-1 lg:gap-3 lg:pb-3 lg:pr-3">
        <nav aria-label="Editor tools" className="hidden w-[92px] flex-none flex-col gap-1.5 pl-3 lg:flex">
          {TABS.map(([k, l, Icon]) => <button key={k} aria-current={tab === k ? "page" : undefined} onClick={() => pick(k)} className={`${tabButton} min-h-[72px] ${tab === k ? "bg-ink text-white" : "text-soft hover:bg-white hover:text-ink"}`}><Icon className={`size-[22px] ${tab === k ? "text-lime" : ""}`} aria-hidden />{l}</button>)}
        </nav>
        <div ref={panel} className={`${view === "edit" ? "block" : "hidden"} min-h-0 w-full min-w-0 overflow-y-auto px-4 pb-6 pt-3 sm:px-6 lg:block lg:w-[430px] lg:flex-none`}>
          {(tab === "templates" || tab === "style") && <div className="sticky -top-3 z-20 -mx-4 -mt-3 mb-5 h-[210px] overflow-hidden bg-sand px-4 pt-4 sm:-mx-6 lg:hidden"><div className="paper mx-auto w-[260px] overflow-hidden rounded-t-lg"><ResumeThumb resume={resume} /></div></div>}
          {tab === "write" && <>
            {open === "" && <div className="mb-5"><h1 className="font-head text-3xl font-semibold tracking-[-.025em]">{ready === parts.length ? "All filled in" : ready ? "Keep going" : "Let’s make it yours"}</h1><p className="mt-1 text-soft">{ready} of {parts.length} parts filled in<span className="hidden lg:inline">. You can also click any text on the page and type.</span></p><div className="mt-3 h-2.5 overflow-hidden rounded-full bg-sand" aria-hidden><div className="h-full origin-left rounded-full bg-ink transition-transform duration-500" style={{ transform: `scaleX(${ready / parts.length})` }} /></div></div>}
            {notice && <div role="status" className="mb-4 flex gap-3 rounded-2xl bg-lime/60 px-4 py-3.5"><p className="flex-1">{byAi ? <><b>Your first draft is ready.</b> Check every line, fill in the [blanks], and remove anything that is not true.</> : <><b>Your file is in.</b> Read through each section. Lines from unusual layouts sometimes land in the wrong place.</>}</p><button className="icon-btn" aria-label="Dismiss" onClick={() => setNotice(false)}><X className="size-5" /></button></div>}
            {open === "" && example.size > 0 && <ExampleNote edit={edit} />}
            {blank && open === "" && <div className="mb-4 rounded-2xl bg-lilac/60 px-4 py-3.5"><b>Rather not start from an empty page?</b><p>Load an example and replace it with your own.</p><div className="mt-3 flex flex-wrap gap-2">{(Object.keys(SAMPLE_NAMES) as Who[]).map((k) => <button key={k} className="btn btn-sm bg-white" onClick={() => fill(k)}>{SAMPLE_NAMES[k]}</button>)}</div></div>}
            <AiPlace value={{ id, back: `/builder/${id}` }}><ContentPanel data={resume.data} edit={edit} open={open} setOpen={show} example={fresh} tips={checks.filter((c) => !c.ok && c.target === open)} finish={() => pick("score")} /></AiPlace>
          </>}
          {tab !== "write" && <div className="mb-5"><h1 className="font-head text-3xl font-semibold tracking-[-.025em]">{TITLES[tab][0]}</h1><p className="mt-1 text-soft">{TITLES[tab][1]}</p></div>}
          {tab === "templates" && <TemplatePanel resume={resume} set={style} />}
          {tab === "style" && <>{count > 1 && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-lime p-4"><p className="font-semibold" role="status">{squeeze === "full" ? `Still ${count} pages. Shorten or hide a section.` : `Your resume is ${count} pages`}</p><button className="btn btn-main btn-sm" onClick={() => setSqueeze("on")}>Fit to one page</button></div>}<StylePanel resume={resume} set={style} setPhoto={(photo) => edit((d) => ({ ...d, basics: { ...d.basics, photo } }))} /></>}
          {tab === "score" && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-lilac/60 px-4 py-3.5"><p><b className="block">Finished editing?</b>{access.open ? "Download it as PDF or Word." : canSave ? `You have ${access.pass?.left} downloads left.` : `Download it from ₹${PLANS.single.price}.`}</p><button className="btn btn-main btn-sm" onClick={() => setMenu(true)}><Download className="size-[18px]" />{canSave ? "Download" : "See the plans"}</button></div>}
          {tab === "score" && <CheckPanel resume={resume} go={go} example={example.size > 0} edit={editOnPage} />}
        </div>
        <div className={`${view === "preview" ? "flex" : "hidden"} relative min-w-0 flex-1 flex-col overflow-clip bg-sand lg:flex lg:rounded-[28px]`}>
          <StyleBar design={resume.design} set={style} pages={count} fit={() => setSqueeze("on")} tooLong={squeeze === "full"} />
          <div ref={desk} className="min-h-0 flex-1 overflow-auto px-3 pb-10 pt-5 lg:pt-7"><Canvas resume={resume} pages={pages} scale={scale} edit={editOnPage} go={go} /></div>
          <div className="paper absolute bottom-4 right-4 hidden items-center rounded-full px-1.5 py-1 lg:flex">
            <button className="icon-btn !rounded-full" aria-label="Zoom out" onClick={() => setZoom(Math.max(0.3, scale - 0.1))}><Minus className="size-4" /></button>
            <button className="min-w-14 text-center text-[15px] font-medium tabular-nums" title="Fit to width" onClick={() => setZoom(0)}>{Math.round(scale * 100)}%</button>
            <button className="icon-btn !rounded-full" aria-label="Zoom in" onClick={() => setZoom(Math.min(1.8, scale + 0.1))}><Plus className="size-4" /></button>
            <button className="rounded-full px-3 py-1.5 text-[15px] font-medium hover:bg-cream" onClick={() => setZoom(Math.max(0.3, ((desk.current?.clientHeight ?? 800) - 120) / PAGE_H))}>Whole page</button>
          </div>
        </div>
      </div>
      <nav aria-label="Editor tools" className="grid flex-none grid-cols-5 gap-1 border-t border-line bg-white px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 lg:hidden">
        {TABS.map(([k, l, Icon]) => { const on = view === "edit" && tab === k; return <button key={k} aria-current={on ? "page" : undefined} onClick={() => pick(k)} className={`${tabButton} min-h-14 ${on ? "bg-ink text-white" : "text-soft"}`}><Icon className={`size-5 ${on ? "text-lime" : ""}`} aria-hidden />{l}</button>; })}
        <button aria-current={view === "preview" ? "page" : undefined} onClick={() => setView("preview")} className={`${tabButton} min-h-14 ${view === "preview" ? "bg-ink text-white" : "text-soft"}`}><FileText className={`size-5 ${view === "preview" ? "text-lime" : ""}`} aria-hidden />Page</button>
      </nav>
      <Cheer when={ready === parts.length} />
      {measurer}
      {createPortal(<div id="print-root">{access.open ? render() : <p style={{ padding: "30mm", fontSize: 20 }}>To print or save this resume, choose Download in the editor first.</p>}</div>, document.body)}
    </div>
  );
}
