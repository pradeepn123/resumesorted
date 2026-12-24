"use client";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImportZone, type Checked } from "@/components/site/ImportZone";
import { PageTop } from "@/components/site/PageTop";
import { fixText, marksFor, readOut, review } from "@/lib/check";
import { useHydrated } from "@/lib/hydrated";
import { useResumes } from "@/lib/store";
import type { ResumeData } from "@/lib/types";
import { Findings, Scores } from "./Findings";
import { JobMatch } from "./JobMatch";
import { PageMap, type Pin } from "./PageMap";
import { Proofread } from "./Proofread";

const KEY = "resumesorted-checker";
const LOOKS = [
  ["Can software read it?", "We list the name, contact details, jobs, dates and skills it finds, so you see what gets lost.", "bg-lilac"],
  ["Where the layout breaks", "For a PDF, your page is drawn with each problem marked: columns, tiny text, pictures and tight edges.", "bg-peach"],
  ["What to change in the text", "Spelling, weak phrases, repeated words, missing numbers and dates, each with the line it is on.", "bg-mint"],
];
export function Checker() {
  const ready = useHydrated(), [got, setGot] = useState<Checked | null>(null), resumes = useResumes((s) => s.resumes);
  // Kept for this tab only, so logging in for the proofread does not lose the result.
  useEffect(() => { try { const v = sessionStorage.getItem(KEY); if (v) setGot(JSON.parse(v)); } catch { /* start fresh */ } }, []);
  const keep = (c: Checked | null) => { setGot(c); try { if (c) sessionStorage.setItem(KEY, JSON.stringify(c)); else sessionStorage.removeItem(KEY); } catch { /* still shown, not kept */ } };
  if (got) return <Result got={got} keep={keep} />;
  const mine = ready ? Object.values(resumes).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5) : [];
  return (
    <>
      <PageTop title="Check your resume before they do">Upload the file you send to employers. You get a score, an ATS check, and the exact lines and places to fix. Free, with no account.</PageTop>
      <div className="wrap grid gap-10 py-12 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
        <div><ImportZone paste onRead={(c) => { keep(c); window.scrollTo({ top: 0 }); }} /></div>
        <div>
          {mine.length > 0 && <div className="mb-8"><h2 className="font-head text-xl font-semibold">Or check one you made here</h2><ul className="mt-3 space-y-2">{mine.map((r) => <li key={r.id}><Link href={`/builder/${r.id}?tab=score`} className="flex items-center gap-3 rounded-2xl border-[1.5px] border-transparent bg-white px-4 py-3 font-semibold hover:border-ink"><span className="min-w-0 flex-1 truncate">{r.name}</span><ChevronRight className="size-5 flex-none" aria-hidden /></Link></li>)}</ul></div>}
          <ul className="space-y-3">{LOOKS.map(([t, d, c]) => <li key={t} className={`card p-6 ${c}`}><h2 className="font-head text-xl font-semibold tracking-[-.02em]">{t}</h2><p className="mt-1">{d}</p></li>)}</ul>
        </div>
      </div>
    </>
  );
}

function Result({ got, keep }: { got: Checked; keep: (c: Checked | null) => void }) {
  const { data, facts, name } = got, router = useRouter(), create = useResumes((s) => s.create), [picked, setPicked] = useState(""), [fixed, setFixed] = useState(false), map = useRef<HTMLDivElement>(null);
  const report = useMemo(() => review(data, { file: facts }), [data, facts]), found = useMemo(() => readOut(data), [data]);
  const pins = useMemo<Pin[]>(() => report.checks.filter((c) => !c.ok).map((check) => ({ check, marks: marksFor(check, facts) })).filter((p) => p.marks.length).map((p, i) => ({ ...p, n: i + 1 })), [report, facts]);
  const latest = useRef(got); useEffect(() => { latest.current = got; }, [got]);
  const apply = (fn: (d: ResumeData) => ResumeData) => { setFixed(true); keep({ ...latest.current, data: fn(latest.current.data) }); };
  const show = (id: string) => { setPicked(id); requestAnimationFrame(() => map.current?.querySelector(`[data-mark="${id}"]`)?.scrollIntoView({ block: innerWidth < 1024 ? "center" : "nearest" })); };
  const pick = (id: string) => { setPicked(id); document.getElementById(`check-${id}`)?.scrollIntoView({ block: "center" }); };
  // An address hidden behind a word is brought into the open.
  const hidden = (re: RegExp) => facts.links.find((u) => re.test(u))?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") ?? "";
  const edit = () => router.push(`/builder/${create({ data: { ...data, basics: { ...data.basics, linkedin: data.basics.linkedin || hidden(/linkedin\.com\/in\//i), github: data.basics.github || hidden(/github\.com\/[^/]+\/?$/i) } }, template: "ledger" })}?imported=1`);
  const missing = found.filter(([, v]) => !v).length, todo = report.checks.filter((c) => !c.ok).length, paged = facts.pages.length > 0;
  return (
    <>
      <PageTop title={todo ? `${todo} ${todo === 1 ? "thing" : "things"} to fix` : "Nothing left to fix"} side={<><button className="btn btn-line" onClick={() => keep(null)}>Check another file</button><button className="btn btn-main go" onClick={edit}>Fix it in the editor</button></>}><span className="break-words">{facts.kind === "paste" ? "The text you pasted" : name}. The editor opens it in a clean one-column template that application software can read.</span></PageTop>
      <div className="wrap py-10">
        <Scores report={report} wide />
        {fixed && <p role="status" className="mt-4 rounded-2xl bg-lime/60 px-4 py-3">Your changes are in the copy on this page. The file on your computer is still the old one, so open the editor to finish and download it.</p>}
        <div className={`mt-8 grid gap-8 lg:gap-12 ${paged ? "lg:grid-cols-2" : "lg:grid-cols-[1.35fr_1fr]"}`}>
          <div className={`min-w-0 space-y-8 ${paged ? "lg:order-2" : ""}`}>
            <Proofread data={data} apply={apply} back="/checker" />
            <Findings report={report} fix={(l) => apply((d) => l.reduce((n, f) => fixText(n, f.text, f.fix ?? f.text), d))} pins={new Map(pins.map((p) => [p.check.id, p.n]))} picked={picked} show={show} />
            {paged && <JobMatch data={data} />}
          </div>
          <div className="min-w-0 space-y-8">
            <section className="card bg-white p-5 sm:p-6">
              <h2 className="font-head text-xl font-semibold tracking-[-.02em]">What software found</h2><p className="text-soft">{missing ? `${missing} of ${found.length} details are missing. If one is in your file, software may miss it too.` : "Every detail was found. Check that each one is right."}</p>
              <dl className="mt-3 divide-y divide-line">{found.map(([k, v]) => <div key={k} className="grid grid-cols-[104px_minmax(0,1fr)] gap-3 py-2"><dt className="text-soft">{k}</dt><dd className="break-words font-medium">{v || <span className="rounded bg-peach px-2 py-0.5">Not found</span>}</dd></div>)}</dl>
            </section>
            {paged ? <section className="lg:sticky lg:top-[92px]"><h2 className="font-head text-xl font-semibold tracking-[-.02em]">Your page, as software sees it</h2><p className="mb-4 text-soft">{pins.length ? "Drawn from the text in your file, without its colours and fonts. Press a number to see the problem." : "Drawn from the text in your file. No problem spots to mark."}</p><div ref={map} className="lg:max-h-[calc(100dvh-220px)] lg:overflow-y-auto lg:rounded-md"><PageMap pages={facts.pages} pins={pins} picked={picked} pick={pick} /></div>{facts.pageCount! > facts.pages.length && <p className="mt-3 text-soft">Only the first {facts.pages.length} pages are drawn.</p>}</section>
              : <p className="card bg-sand p-5">{facts.kind === "docx" || facts.kind === "doc" ? "A Word file does not say where each line sits on the page. Save it as a PDF and check that to see the problem spots marked on your page." : "Text has no layout to check. Upload the PDF you send to employers to see the problem spots marked on your page."}</p>}
            {!paged && <JobMatch data={data} />}
          </div>
        </div>
      </div>
    </>
  );
}
