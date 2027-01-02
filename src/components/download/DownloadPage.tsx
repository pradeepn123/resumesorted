"use client";
import { ArrowLeft, Check, FileText, FileType2, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Away, useAway } from "@/components/auth/Away";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { ResumeThumb, usePages } from "@/components/resume/ResumePages";
import { useSession } from "@/lib/auth-client";
import { count } from "@/lib/count";
import { useHydrated } from "@/lib/hydrated";
import { hasLetter, isExampleLetter } from "@/lib/letter";
import { isRealName, sameName } from "@/lib/names";
import { isPlan, lasts, PLANS, type PlanId } from "@/lib/plans";
import { priceWith, REWARDS, rupees } from "@/lib/rewards";
import { exampleParts } from "@/lib/sample";
import type { GoogleState } from "@/lib/server/auth";
import { JOBS_ON, SITE } from "@/lib/site";
import { useResumes } from "@/lib/store";
import { BLANK, type Resume } from "@/lib/types";
import { getTemplate } from "@/lib/templates";
import { ApiError, day, inTemplate, usePay, useUnlocked } from "./access";
import { Details } from "./Details";

export function DownloadPage({ id, google }: { id: string; google: GoogleState }) {
  const ready = useHydrated(), resume = useResumes((s) => s.resumes[id]), away = useAway();
  if (!ready) return <div className="min-h-[70vh]" />;
  if (away) return <Away />;
  if (!resume) return <div className="wrap py-24 text-center"><h1 className="display text-4xl">This resume is not on this device</h1><p className="mb-6 mt-3 text-soft">Resumes made without an account stay in the browser where you made them.</p><Link className="btn btn-main" href="/dashboard">Go to my resumes</Link></div>;
  return <Checkout key={id} resume={resume} google={google} />;
}

const HOW = {
  pdf: { name: "PDF", Icon: FileText, best: "Best for applying and emailing", steps: ["Press Download PDF. The print window of your browser opens.", "On a computer, set the printer or destination to Save as PDF, then press Save. On an iPhone, press Share, then Save to Files.", "Send the saved file. It looks exactly like the page here."] },
  word: { name: "Word", Icon: FileType2, best: "Best when someone asks for a file they can edit", steps: ["Press Download Word. The .docx file saves by itself.", "Look in your Downloads folder and open it in Word or Google Docs.", "It has the same text in a simple layout, so it does not look exactly like the page."] },
} as const;
/** One numbered part of the page. */
function Step({ n, title, now, done, children }: { n: number; title: string; now: boolean; done: boolean; children: ReactNode }) {
  return (
    <section aria-current={now ? "step" : undefined} className={`card p-5 sm:p-8 ${now ? "bg-white" : "bg-white/60"}`}>
      <h2 className="font-head flex items-center gap-3.5 text-2xl font-semibold tracking-[-.02em]"><span className={`grid size-9 flex-none place-items-center rounded-full text-base ${done ? "bg-mint" : now ? "bg-ink text-white" : "bg-sand"}`}>{done ? <Check className="size-5" strokeWidth={3} aria-label="Done" /> : n}</span>{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}
const Note = ({ children, tone = "bg-peach/60", role }: { children: ReactNode; tone?: string; role?: "status" | "alert" }) => <div role={role} className={`mb-4 rounded-2xl px-4 py-3.5 ${tone}`}>{children}</div>;

function Checkout({ resume, google }: { resume: Resume; google: GoogleState }) {
  const { id, design } = resume, { data: session, isPending } = useSession(), access = useUnlocked(id, design.template, session?.user.id), edit = useResumes((s) => s.edit), setDesign = useResumes((s) => s.setDesign);
  const asked = useSearchParams().get("plan"), [plan, setPlan] = useState<PlanId>(isPlan(asked) ? asked : "single"), [save, setSave] = useState(true);
  const [paid, setPaid] = useState(false), [note, setNote] = useState<{ text: string; busy?: boolean; bad?: boolean } | null>(null), [checking, setChecking] = useState(false);
  const files = useRef<HTMLDivElement>(null);
  const written = hasLetter(resume.data), [file, setFile] = useState<"resume" | "letter">(useSearchParams().get("file") === "letter" ? "letter" : "resume"), letter = file === "letter", { measurer, render } = usePages(resume, letter), title = letter ? `${resume.data.basics.name || resume.name || "My"} cover letter` : resume.name || "Resume";
  const onPaid = async () => { setPaid(true); await access.check(); setTimeout(() => files.current?.scrollIntoView({ block: "start" }), 60); };
  const { pay, busy, error } = usePay({ resumeId: id, template: design.template, onPaid, check: access.check });
  // The browser uses the page title as the PDF file name.
  useEffect(() => { const old = document.title; document.title = title; return () => { document.title = old; }; }, [title]);

  const loggedIn = Boolean(session), loading = isPending || (loggedIn && access.unlocked === null && !access.failed), unsure = loggedIn && Boolean(access.failed), can = loggedIn && access.unlocked === true;
  const { pass, points, practice, ended, covered } = access, others = pass ? [] : Object.entries(covered).filter(([k]) => k !== id).map(([, t]) => t), look = getTemplate(design.template).name, only = access.only;
  const name = resume.data.basics.name, wrongName = access.name !== null && !sameName(access.name, name), firstName = access.name === null && isRealName(name);
  const cost = (k: PlanId) => priceWith(k, save ? points : 0), total = cost(plan), back = `/${letter ? "letter" : "builder"}/${id}`, next = `/download/${id}?plan=${plan}${letter ? "&file=letter" : ""}`, q = encodeURIComponent(next);
  const example = letter ? isExampleLetter(resume.data.letter) || exampleParts(resume.data).has("basics") : exampleParts(resume.data).size > 0, blanks = letter ? BLANK.test(resume.data.letter?.body ?? "") : resume.data.sections.some((s) => s.visible && s.items.some((i) => BLANK.test(i.text)));
  const fails = (e: unknown) => setNote({ bad: true, text: e instanceof TypeError ? "The site could not be reached. Check your connection and try again." : (e as Error).message });
  const pdf = async () => {
    setNote({ text: "Getting your PDF ready", busy: true });
    try { await access.take(name); } catch (e) { fails(e); return; }
    count("download");
    setTimeout(() => { window.print(); setNote({ text: "In the print window, choose Save as PDF. Closed it by mistake? Press Download PDF again, it costs nothing extra." }); }, 50);
  };
  const word = async () => {
    setNote({ text: "Making your Word file", busy: true });
    try {
      const res = await fetch(`/api/export/docx${letter ? "?letter=1" : ""}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(resume) });
      if (!res.ok) { void access.check(); throw new ApiError((await res.json().catch(() => ({}))).error || "The Word file could not be made. Try again in a minute.", res.status); }
      const url = URL.createObjectURL(await res.blob()), a = document.createElement("a");
      a.href = url; a.download = `${title}.docx`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
      count("download");
      setNote({ text: "Your Word file is downloaded. Look in your Downloads folder." }); void access.check();
    } catch (e) { fails(e); }
  };
  return (
    <div className="wrap pt-6">
      <Link href={back} className="inline-flex min-h-10 items-center gap-2 font-medium hover:underline"><ArrowLeft className="size-4" aria-hidden />Back to editing</Link>
      <h1 className="display mt-3 text-[clamp(36px,5vw,64px)]">{can ? "Your resume is ready" : "Download your resume"}</h1>
      <p className="mt-3 max-w-[60ch] text-lg text-soft">{can ? "Choose PDF or Word below." : loggedIn ? "Choose a plan, pay once, and save your resume as PDF or Word. Nothing renews." : "Log in, choose a plan and save your resume as PDF or Word. You pay once and nothing renews."}</p>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <div className="min-w-0 space-y-4">
          <Step n={1} title={loggedIn ? "Logged in" : "Log in"} now={!loggedIn && !loading} done={loggedIn}>
            {loggedIn ? <p className="text-soft">You are logged in as <b className="text-ink [overflow-wrap:anywhere]">{session!.user.email}</b>. Your resume and your plan are kept in this account.</p> : isPending ? <p className="text-soft">Checking your login</p> : <>
              <p className="mb-5 max-w-[56ch] text-soft">An account is free. It keeps your resume safe and remembers what you paid for.</p>
              <div className="grid gap-3 sm:max-w-[420px]">{google !== "off" && <GoogleButton state={google} next={next} />}<Link className="btn btn-main" href={`/signup?next=${q}`}>Create an account with email</Link></div>
              <p className="mt-4">Have an account? <Link className="font-semibold underline" href={`/login?next=${q}`}>Log in</Link></p>
            </>}
          </Step>
          <Step n={2} title={can ? "Your plan" : "Choose a plan"} now={loggedIn && !can && !loading} done={can}>
            {loading ? <p className="text-soft">Checking your plan</p> : unsure && !can ? <div role="alert">
              <p className="font-semibold">{paid ? "Payment received" : "We could not check your plan"}</p>
              <p className="mt-1 max-w-[56ch] text-soft">{paid ? "Your download could not be loaded yet. You will not be charged again." : "This is a problem on our side or with your connection. If you have paid, your payment is safe. Do not pay again."} Still stuck? Write to {SITE.email}.</p>
              <button className="btn btn-main mt-4" disabled={checking} onClick={async () => { setChecking(true); await access.check(); setChecking(false); }}>{checking ? "Checking" : "Check again"}</button>
            </div> : can ? <>
              {paid && <Note role="status" tone="bg-mint"><b className="block">{practice ? "Practice payment done" : "Payment received"}</b>{practice ? "No money was taken. " : ""}You can download your resume now.</Note>}
              <p className="text-soft">{access.open && access.until ? <>Download this resume in {look} as often as you like until <b className="text-ink">{day(access.until)}</b>. You can edit it and download it again.</> : !covered[id] && pass ? <>You have <b className="text-ink">{pass.left} of {PLANS.pass.templates} templates left</b> until {day(pass.until)}. Downloading this resume in {look} uses 1. After that, you can download it again free.</> : pass && pass.left > 0 ? <>You have <b className="text-ink">{pass.left} {pass.left === 1 ? "template" : "templates"} left</b> until {day(pass.until)}. Downloading this resume in {look} uses 1.</> : <>You can download this resume in <b className="text-ink">1 template</b>. You can still choose a different one before you download.</>}</p>
            </> : <>
              {only && <Note><b className="block">Your plan covers this resume in {only.map((t) => getTemplate(t).name).join(", ")}</b>It is in {look} now. Change it back to download it free, or choose a plan to have it in {look} too.<div className="mt-3 flex flex-wrap gap-2">{only.map((t) => <button key={t} className="btn btn-main btn-sm" onClick={() => setDesign(id, inTemplate(t, design))}>Change back to {getTemplate(t).name}</button>)}</div></Note>}
              {others.length > 0 && !only && !ended && <Note>Your plan covers {others.length === 1 ? "one other resume" : `${others.length} other resumes`} until {day(Math.max(...others))}. You can keep editing this one. Choose a plan to download it.</Note>}
              {ended && <Note>Your {lasts("single")} to download this resume is over. The resume is still here and you can keep editing it. Pay again to download it.</Note>}
              {pass?.left === 0 && <Note>You have used all {PLANS.pass.templates} templates in your plan. Those stay free to download again until {day(pass.until)}.</Note>}
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Plan">
                {(Object.keys(PLANS) as PlanId[]).map((k) => { const p = PLANS[k], on = plan === k; return (
                  <label key={k} className={`flex cursor-pointer flex-col rounded-2xl border-2 p-5 ${on ? "border-ink bg-wash" : "border-line bg-white hover:border-ink/40"}`}>
                    <span className="flex items-center gap-3 font-semibold"><input type="radio" name="plan" className="size-5 flex-none accent-ink" checked={on} onChange={() => setPlan(k)} />{p.name}</span>
                    <span className="display my-4 text-5xl">₹{p.price}</span>
                    <span className="text-[15px] leading-relaxed text-soft">{p.note}</span>
                  </label>
                ); })}
              </div>
              {points > 0 && <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-2xl bg-lime/60 px-4 py-3.5"><input type="checkbox" className="size-5 flex-none accent-ink" checked={save} onChange={(e) => setSave(e.target.checked)} /><span>Use {priceWith(plan, points).used} of your {points} points: <b>{priceWith(plan, points).used}% off</b></span></label>}
              <dl className="mt-5 space-y-2 border-t border-line pt-5">
                <div className="flex justify-between gap-4"><dt>{PLANS[plan].name}, {lasts(plan)}</dt><dd>₹{PLANS[plan].price}</dd></div>
                {total.used > 0 && <div className="flex justify-between gap-4"><dt>Points discount, {total.used}%</dt><dd>−{rupees(PLANS[plan].price * 100 - total.paise)}</dd></div>}
                <div className="flex justify-between gap-4 text-xl font-bold"><dt>You pay once</dt><dd>{rupees(total.paise)}</dd></div>
              </dl>
              <p className="mt-4 text-[15px]">This resume is in the <b>{look}</b> template. You can change it until your first download, which {plan === "single" ? "fixes it" : `uses 1 of your ${PLANS.pass.templates}`}.</p>
              {firstName && <p className="mt-2 text-[15px]">The name on this resume is <b>{name}</b>. After the first download it cannot be changed to another person’s name.</p>}
              {error && <p role="alert" className="mt-4 rounded-2xl bg-[#fbe6e4] px-4 py-3.5 text-danger">{error}</p>}
              {loggedIn ? <><button className="btn btn-main btn-lg mt-5 w-full" disabled={busy} onClick={() => pay(plan, save)}>{busy ? "Opening the payment" : `Pay ${rupees(total.paise)}`}</button><p className="mt-3 text-center text-[15px] text-soft">{practice ? "Practice mode on this computer: no money is taken." : "UPI, cards and net banking through Razorpay. We never see your card number."}</p></>
                : <p className="mt-5 rounded-2xl bg-sand px-4 py-3.5">Log in first, then you can pay here. Your choice is kept.</p>}
              <p className="mt-3 text-center text-[15px]"><Link className="font-semibold underline" href="/invite">Invite a friend</Link> and get {REWARDS.perFriend}% off</p>
            </>}
          </Step>
          <div ref={files} className="scroll-mt-24"><Step n={3} title="Download" now={can} done={false}>
            <div className="mb-5 flex rounded-full bg-sand p-1" role="group" aria-label="What to download">{([["resume", "Resume"], ["letter", "Cover letter"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={file === k} onClick={() => { setNote(null); setFile(k); }} className={`min-h-11 flex-1 rounded-full px-4 font-semibold ${file === k ? "bg-white shadow-sm" : "text-soft"}`}>{l}</button>)}</div>
            {letter && !written && <Note tone="bg-lilac/60"><b className="block">There is no cover letter yet</b>It is included in your plan and matches this resume.<div className="mt-3"><Link className="btn btn-main btn-sm" href={`/letter/${id}`}>Write the cover letter</Link></div></Note>}
            {can && example && <Note>Some example text is still in this {letter ? "letter" : "resume"}. <Link className="font-semibold underline" href={back}>Replace it</Link> before you send it.</Note>}
            {can && blanks && <Note>Some phrases still have blanks like [number]. <Link className="font-semibold underline" href={back}>Fill them in</Link> before you send it.</Note>}
            {can && !access.open && <Note tone="bg-lilac/60"><b className="block">Check the template first: {look}</b>{pass && pass.left > 0 ? pass.left === 1 ? "This download uses the last template in your plan." : `This download uses 1 of the ${pass.left} templates you have left.` : "After this download, your plan covers this resume in this template only."} You can still change the text, colours and font. <Link className="font-semibold underline" href={`/builder/${id}?tab=templates`}>Choose another template</Link></Note>}
            {can && firstName && <Note tone="bg-lilac/60"><b className="block">Check the name first: {name}</b>After the first download you can only make small corrections to it. <Link className="font-semibold underline" href={back}>Change it now</Link></Note>}
            {can && wrongName && <Note role="alert"><b className="block">This resume was first downloaded for {access.name}</b>It cannot be downloaded as {name || "a resume without a name"}. For someone else, make a new resume.<div className="mt-3 flex flex-wrap gap-2"><button className="btn btn-main btn-sm" onClick={() => { setNote(null); edit(id, (d) => ({ ...d, basics: { ...d.basics, name: access.name! } }), true); }}>Change the name back</button><Link className="btn btn-line btn-sm" href="/create">Make a new resume</Link></div></Note>}
            {note && <Note role={note.bad ? "alert" : "status"} tone={note.bad ? "bg-[#fbe6e4] text-danger" : "bg-mint"}><span className="flex items-center gap-3"><span className="flex-1">{note.text}</span>{!note.busy && <button className="icon-btn" aria-label="Dismiss" onClick={() => setNote(null)}><X className="size-5" /></button>}</span></Note>}
            <div className="grid gap-3 md:grid-cols-2">
              {(["pdf", "word"] as const).map((k) => { const { name: file, Icon, best, steps } = HOW[k]; return (
                <div key={k} className="flex flex-col rounded-2xl border-2 border-line bg-white p-5">
                  <h3 className="flex items-center gap-3 text-xl font-bold"><Icon className="size-6" aria-hidden />{file}</h3><p className="mt-1 font-medium">{best}</p>
                  <ol className="mb-6 mt-4 space-y-2.5 text-[15px] text-soft">{steps.map((s, i) => <li key={s} className="flex gap-3"><span className="grid size-6 flex-none place-items-center rounded-full bg-sand text-sm font-semibold text-ink">{i + 1}</span>{s}</li>)}</ol>
                  <button className="btn btn-main mt-auto w-full" disabled={!can || wrongName || note?.busy || (letter && !written)} onClick={k === "pdf" ? pdf : word}>Download {file}</button>
                </div>
              ); })}
            </div>
            {JOBS_ON && can && <Link className="btn btn-line mt-4 w-full" href={`/jobs?resume=${id}`}>Find jobs that fit this resume</Link>}
            {!can && !loading && <p className="mt-4 text-center text-[15px] text-soft">The buttons work as soon as you have {loggedIn ? "paid" : "logged in and paid"}.</p>}
          </Step></div>
        </div>
        <aside className="card bg-sand p-5 max-lg:order-first max-lg:flex max-lg:items-center max-lg:gap-4 lg:sticky lg:top-24" aria-label="Your resume">
          <div className="paper w-20 flex-none overflow-hidden rounded-md lg:w-full"><ResumeThumb resume={resume} letter={letter && written} /></div>
          <div className="min-w-0 lg:mt-4"><p className="truncate text-lg font-bold">{resume.name || "Untitled resume"}</p>{name && <p className="truncate text-soft">For {name}</p>}<Link className="mt-1 inline-block font-semibold underline" href={back}>Edit this {letter ? "letter" : "resume"}</Link></div>
        </aside>
      </div>
      <Details />
      {measurer}
      {createPortal(<div id="print-root">{access.open && !wrongName && (access.name !== null || !isRealName(name)) ? render() : <p style={{ padding: "30mm", fontSize: 20 }}>To print or save this resume, choose Download PDF on the page first.</p>}</div>, document.body)}
    </div>
  );
}
