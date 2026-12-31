"use client";
import { ArrowLeft, Download, FileText, Palette, PenLine, Redo2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Away, useAway } from "@/components/auth/Away";
import { TemplatePanel } from "@/components/builder/DesignPanel";
import { Field } from "@/components/builder/Fields";
import { SaveState } from "@/components/builder/SaveState";
import { inTemplate, useUnlocked } from "@/components/download/access";
import { ResumeThumb, usePages } from "@/components/resume/ResumePages";
import { Mark } from "@/components/site/Logo";
import { useSession } from "@/lib/auth-client";
import { useHydrated } from "@/lib/hydrated";
import { CLOSINGS, greet, isExampleLetter, newLetter, starter } from "@/lib/letter";
import { PAGE_H, PAGE_W } from "@/lib/paginate";
import { cleared, exampleParts } from "@/lib/sample";
import { useResumes, useSaveError } from "@/lib/store";
import { FONTS, getTemplate } from "@/lib/templates";
import { BLANK, type Basics, type FontId, type Letter, type Resume } from "@/lib/types";
import { useSync } from "@/lib/sync";
import { LetterAi } from "./LetterAi";

export function LetterEditor({ id }: { id: string }) {
  const ready = useHydrated(), resume = useResumes((s) => s.resumes[id]), away = useAway();
  if (!ready) return <div className="min-h-screen bg-wash" />;
  if (away) return <main className="min-h-screen bg-wash"><Away /></main>;
  if (!resume) return <main className="grid min-h-screen place-items-center bg-wash p-6 text-center"><div><h1 className="display text-4xl">This cover letter is not on this device</h1><p className="mb-6 mt-3 text-soft">Without an account, your work stays in the browser where you made it.</p><Link className="btn btn-main" href="/cover-letter">Start a cover letter</Link></div></main>;
  return <Editor resume={resume} />;
}

const TABS = [["write", "Write", PenLine], ["design", "Design", Palette]] as const;
type Tab = (typeof TABS)[number][0];
const Box = ({ title, note, children }: { title: string; note?: React.ReactNode; children: React.ReactNode }) => <section className="card bg-white p-5"><h2 className="font-head text-xl font-semibold tracking-[-.02em]">{title}</h2>{note && <p className="mt-1 text-[15px] text-soft">{note}</p>}<div className="mt-4 grid grid-cols-2 gap-4">{children}</div></section>;

function Editor({ resume }: { resume: Resume }) {
  const { id, data, design } = resume, { edit, setDesign, undo, redo } = useResumes(), hist = useResumes((s) => s.history[id]), saveError = useSaveError((s) => s.failed), sync = useSync();
  const { data: session } = useSession(), access = useUnlocked(id, design.template, session?.user.id);
  const [tab, setTab] = useState<Tab>("write"), [view, setView] = useState<"edit" | "preview">("edit"), [fit, setFit] = useState(0.7), desk = useRef<HTMLDivElement>(null);
  // Nothing is saved until something is typed.
  const [first] = useState(() => newLetter(data)), letter = data.letter ?? first, shown: Resume = data.letter ? resume : { ...resume, data: { ...data, letter } };
  const { measurer, count, render } = usePages(shown, true);
  const put = useCallback((p: Partial<Letter>, own = false) => edit(id, (d) => ({ ...d, letter: { ...(d.letter ?? first), ...p } }), own), [edit, id, first]);
  const field = (k: keyof Omit<Letter, "size">) => ({ value: letter[k], onChange: (v: string) => put({ [k]: v }) });
  const basic = (k: keyof Basics) => ({ value: data.basics[k], onChange: (v: string) => edit(id, (d) => ({ ...d, basics: { ...d.basics, [k]: v } })) });
  const example = isExampleLetter(letter), ours = exampleParts(data).size > 0, words = letter.body.split(/\s+/).filter(Boolean).length, blanks = BLANK.test(letter.body);

  useEffect(() => {
    const el = desk.current; if (!el) return;
    const ro = new ResizeObserver(() => { if (el.clientWidth) setFit(Math.min(1, (el.clientWidth - (el.clientWidth < 600 ? 24 : 72)) / PAGE_W)); });
    ro.observe(el); return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z") return; e.preventDefault(); (e.shiftKey ? redo : undo)(id); };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [id, undo, redo]);
  // A click on the page opens the box it came from.
  const jump = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement, at = t.closest<HTMLElement>("[data-section]")?.dataset.section;
    if (t.closest("a")) e.preventDefault();
    if (!at) return;
    setView("edit"); setTab("write");
    setTimeout(() => { const box = document.getElementById(at === "basics" ? "letter-you" : `box-${at}`) ?? document.getElementById("box-letter-body"); box?.scrollIntoView({ block: "center" }); box?.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true }); }, 30);
  };
  const tabButton = "flex flex-col items-center justify-center gap-1 rounded-2xl text-[13px] font-semibold transition-colors";
  return (
    <div className="flex h-dvh flex-col bg-cream">
      <header className="flex min-h-[68px] flex-none items-center gap-2 px-3 sm:px-4">
        <Link href="/dashboard" aria-label="My resumes" title="My resumes" className="group relative flex-none"><Mark className="size-10 transition-opacity group-hover:opacity-0" /><span className="absolute inset-0 grid place-items-center rounded-[11px] bg-ink text-white opacity-0 transition-opacity group-hover:opacity-100"><ArrowLeft className="size-5" /></span></Link>
        <div className="min-w-0 px-2 max-sm:hidden"><p className="font-head truncate text-lg font-semibold">Cover letter</p><p className="hidden truncate text-sm text-soft lg:block"><SaveState /></p></div>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <button className="icon-btn" aria-label="Undo" title="Undo" disabled={!hist?.past.length} onClick={() => undo(id)}><Undo2 className="size-5" /></button>
          <button className="icon-btn max-[379px]:!hidden" aria-label="Redo" title="Redo" disabled={!hist?.future.length} onClick={() => redo(id)}><Redo2 className="size-5" /></button>
          <Link className="btn btn-sm bg-white hover:bg-sand" href={`/builder/${id}`}><FileText className="size-[18px] max-sm:hidden" />Resume</Link>
          <Link className="btn btn-main btn-sm" href={`/download/${id}?file=letter`}><Download className="size-[18px] max-sm:hidden" />Download</Link>
        </div>
      </header>
      {sync.state === "error" && <p role="alert" className="flex-none bg-[#fff0d6] px-5 py-2.5">{sync.message}</p>}
      {saveError && <p role="alert" className="flex-none bg-[#fbe6e4] px-5 py-2.5 font-medium text-danger">This browser is out of storage, so your latest changes are not saved. Delete old resumes to make room.</p>}
      {access.only && !access.open && <div role="status" className="flex flex-none flex-wrap items-center gap-x-4 gap-y-2 bg-lilac px-5 py-2.5"><p>Your plan covers this letter in {access.only.map((t) => getTemplate(t).name).join(", ")}, not in {getTemplate(design.template).name}.</p><button className="font-semibold underline" onClick={() => setDesign(id, inTemplate(access.only![0], design))}>Change it back</button></div>}
      <div className="flex min-h-0 flex-1 lg:gap-3 lg:pb-3 lg:pr-3">
        <nav aria-label="Editor tools" className="hidden w-[92px] flex-none flex-col gap-1.5 pl-3 lg:flex">{TABS.map(([k, l, Icon]) => <button key={k} aria-current={tab === k ? "page" : undefined} onClick={() => setTab(k)} className={`${tabButton} min-h-[72px] ${tab === k ? "bg-ink text-white" : "text-soft hover:bg-white hover:text-ink"}`}><Icon className={`size-[22px] ${tab === k ? "text-lime" : ""}`} aria-hidden />{l}</button>)}</nav>
        <div className={`${view === "edit" ? "block" : "hidden"} min-h-0 w-full min-w-0 overflow-y-auto px-4 pb-6 pt-3 sm:px-6 lg:block lg:w-[460px] lg:flex-none`}>
          {tab === "write" ? <div className="space-y-4">
            <div><h1 className="font-head text-3xl font-semibold tracking-[-.025em]">Your cover letter</h1><p className="mt-1 text-soft">One page that says why you fit this job. It always matches your resume.</p></div>
            {(example || ours) && <div className="rounded-2xl bg-peach/60 px-4 py-3.5"><p><b className="font-semibold">{example ? "This is an example letter." : "Some example text is still here."}</b> Put in your own details, or start with empty boxes. Undo brings it back.</p><button type="button" className="btn btn-sm mt-3 bg-white hover:bg-ink hover:text-white" onClick={() => edit(id, (d) => { const c = cleared(d); return { ...c, letter: example ? { ...newLetter(c), size: letter.size } : c.letter }; }, true)}>Clear the example</button></div>}
            <Box title="The job">
              <div id="box-letter-job" className="col-span-2"><Field wide label="Job you are applying for" placeholder="Store Manager" {...field("job")} /></div>
              <div id="box-letter-to" className="col-span-2"><Field wide label="Company" placeholder="Company name" {...field("company")} /></div>
              <Field label="Hiring manager (if you know)" placeholder="Ms Anita Desai" value={letter.manager} onChange={(manager) => put({ manager, ...(letter.greeting === greet(letter.manager) ? { greeting: greet(manager) } : {}) })} />
              <Field label="Company city or address" placeholder="Pune" {...field("place")} />
            </Box>
            <LetterAi id={id} data={data} letter={letter} example={example} set={(body) => put({ body }, true)} />
            <Box title="The letter" note={<>{words} {words === 1 ? "word" : "words"}. Around 150 to 250 is a good length.{count > 1 && <b className="text-danger"> It runs to {count} pages. Shorten it to fit one.</b>}</>}>
              <div id="box-letter-date" className="col-span-2 sm:col-span-1"><Field wide label="Date" {...field("date")} /></div>
              <div id="box-letter-greeting" className="col-span-2 sm:col-span-1"><Field wide label="Greeting" {...field("greeting")} /></div>
              <div id="box-letter-body" className="col-span-2"><Field wide rows={12} label="Your letter" placeholder="Write it yourself, use the AI, or press the button below." {...field("body")} /></div>
              {(!letter.body.trim() || example) && <div className="col-span-2"><button type="button" className="btn btn-line btn-sm" onClick={() => put({ body: starter(data, letter) }, true)}>Start from my resume, without AI</button><p className="mt-2 text-sm text-soft">Puts together a first version with [blanks] for you to fill in.</p></div>}
              {blanks && <p role="status" className="col-span-2 rounded-xl bg-peach/60 px-3.5 py-2.5 text-[15px]">Some [blanks] are left to fill in.</p>}
              <div id="box-letter-closing" className="col-span-2"><Field wide label="Ending" list={CLOSINGS} {...field("closing")} /></div>
            </Box>
            <div id="letter-you"><Box title="Your details" note="Shared with your resume. A change here changes it there too.">
              <Field label="Your name" autoComplete="name" {...basic("name")} /><Field label="Job title" {...basic("title")} />
              <Field label="Email" type="email" autoComplete="email" {...basic("email")} /><Field label="Phone" type="tel" autoComplete="tel" {...basic("phone")} />
              <Field label="City" {...basic("location")} /><Field label="LinkedIn" {...basic("linkedin")} />
            </Box></div>
          </div> : <>
            <div className="sticky -top-3 z-20 -mx-4 -mt-3 mb-5 h-[210px] overflow-hidden bg-sand px-4 pt-4 sm:-mx-6 lg:hidden"><div className="paper mx-auto w-[260px] overflow-hidden rounded-t-lg"><ResumeThumb resume={shown} letter /></div></div>
            <div className="mb-5"><h1 className="font-head text-3xl font-semibold tracking-[-.025em]">Design</h1><p className="mt-1 text-soft">Your resume takes the same template, colour and font, so they look like a set.</p></div>
            <div className="card mb-5 space-y-4 bg-white p-5">
              <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Colour">{getTemplate(design.template).swatches.map((c) => <button key={c} className="swatch !size-10" style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={c === design.accent} onClick={() => setDesign(id, { accent: c })} />)}<label className="flex items-center gap-2 font-medium"><input type="color" className="h-10 w-12 cursor-pointer" value={design.accent} onChange={(e) => setDesign(id, { accent: e.target.value })} />Any colour</label></div>
              <label className="block"><span className="label">Font</span><select className="field" value={design.font} onChange={(e) => setDesign(id, { font: e.target.value as FontId })}>{(Object.keys(FONTS) as FontId[]).map((f) => <option key={f} value={f}>{FONTS[f].name}</option>)}</select></label>
              <label className="block"><span className="flex justify-between font-semibold">Letter text size<span className="font-normal tabular-nums text-soft">{Math.round(letter.size * 100)}%</span></span><input type="range" className="mt-1 h-8 w-full accent-ink" min={0.8} max={1.25} step={0.05} value={letter.size} onChange={(e) => put({ size: Number(e.target.value) })} /></label>
            </div>
            <TemplatePanel letter resume={shown} set={(d) => setDesign(id, d)} only={access.only} until={access.only ? Math.max(...Object.values(access.templates)) : 0} all={access.pass !== null} />
          </>}
        </div>
        <div className={`${view === "preview" ? "block" : "hidden"} min-w-0 flex-1 overflow-clip bg-sand lg:block lg:rounded-[28px]`}>
          <div ref={desk} className="h-full overflow-auto px-3 pb-20 pt-5 lg:pb-10 lg:pt-7"><div className="rz-canvas mx-auto flex flex-col gap-6" style={{ width: PAGE_W * fit }} onClick={jump}>{render().map((p, i) => <div key={i} className="paper overflow-hidden rounded-md" style={{ width: PAGE_W * fit, height: PAGE_H * fit }}><div style={{ transform: `scale(${fit})`, transformOrigin: "0 0", width: PAGE_W }}>{p}</div></div>)}</div></div>
        </div>
      </div>
      <nav aria-label="Editor tools" className="grid flex-none grid-cols-3 gap-1 border-t border-line bg-white px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 lg:hidden">
        {TABS.map(([k, l, Icon]) => { const on = view === "edit" && tab === k; return <button key={k} aria-current={on ? "page" : undefined} onClick={() => { setView("edit"); setTab(k); }} className={`${tabButton} min-h-14 ${on ? "bg-ink text-white" : "text-soft"}`}><Icon className={`size-5 ${on ? "text-lime" : ""}`} aria-hidden />{l}</button>; })}
        <button aria-current={view === "preview" ? "page" : undefined} onClick={() => setView("preview")} className={`${tabButton} min-h-14 ${view === "preview" ? "bg-ink text-white" : "text-soft"}`}><FileText className={`size-5 ${view === "preview" ? "text-lime" : ""}`} aria-hidden />Page</button>
      </nav>
      {measurer}
    </div>
  );
}
