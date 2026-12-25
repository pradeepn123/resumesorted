"use client";
import { ArrowUpRight, Check, LoaderCircle, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAway } from "@/components/auth/Away";
import { useHydrated } from "@/lib/hydrated";
import { ago, askedInWords, type Fit, type Job, type JobSearch, NO_SEARCH, rank, searchFrom, YEARS } from "@/lib/jobs";
import { useResumes } from "@/lib/store";

type Found = { jobs: Job[]; more: boolean; wider: boolean; page: number; for: JobSearch };
const FIELDS = [["title", "Job title", "Sales manager", 80], ["skills", "Skills, separated by commas", "Excel, negotiation, CRM", 400], ["place", "City or state", "Pune", 60]] as const;

export function JobsPage() {
  const ready = useHydrated(), away = useAway(), wanted = useSearchParams().get("resume"), resumes = useResumes((s) => s.resumes);
  const list = useMemo(() => (ready && !away ? Object.values(resumes).sort((a, b) => b.updatedAt - a.updatedAt) : []), [ready, away, resumes]);
  const [form, setForm] = useState(NO_SEARCH), [from, setFrom] = useState(""), [found, setFound] = useState<Found | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState(""), [newest, setNewest] = useState(false);
  const run = useRef(0), filled = useRef(false);

  const search = useCallback(async (s: JobSearch, page = 1) => {
    if (!s.title.trim() && !s.skills.trim()) { setError("Enter a job title or a skill first."); return; }
    const mine = ++run.current; setBusy(true); setError("");
    try {
      const res = await fetch(`/api/jobs?${new URLSearchParams({ title: s.title, skills: s.skills, place: s.place, page: String(page) })}`), body = await res.json().catch(() => ({})) as Partial<Found> & { error?: string };
      if (mine !== run.current) return;
      if (!res.ok || !body.jobs) { setError(body.error ?? "The search did not finish. Try again."); if (page === 1) setFound(null); return; }
      const jobs = body.jobs;
      setFound((old) => ({ jobs: page > 1 && old ? [...old.jobs, ...jobs.filter((j) => !old.jobs.some((o) => o.id === j.id))] : jobs, more: Boolean(body.more), wider: Boolean(body.wider), page, for: s }));
    } catch { if (mine === run.current) setError("We could not reach the job list. Check your connection and try again."); }
    finally { if (mine === run.current) setBusy(false); }
  }, []);
  const use = useCallback((id: string, go: boolean) => {
    const r = resumes[id]; if (!r) return;
    const s = searchFrom(r.data); setFrom(id); setForm(s); setError("");
    if (go && (s.title || s.skills)) void search(s);
  }, [resumes, search]);
  // Filled in once, from the resume they came from or the one they worked on last. It searches by itself only when they pressed Find jobs.
  useEffect(() => {
    if (filled.current || !list.length) return;
    filled.current = true;
    const asked = Boolean(wanted && resumes[wanted]);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    use(asked ? wanted! : list[0].id, asked);
  }, [list, resumes, wanted, use]);

  const fits = useMemo(() => { const r = found ? rank(found.jobs, found.for) : []; return newest ? [...r].sort((a, b) => b.job.posted.localeCompare(a.job.posted)) : r; }, [found, newest]);
  const set = (k: keyof JobSearch) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const empty = from && !form.title && !form.skills;
  return (
    <div className="wrap pb-20 pt-8">
      <form role="search" className="card bg-white p-5 sm:p-7" onSubmit={(e) => { e.preventDefault(); void search(form); }}>
        {list.length > 0 && <label className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1.5"><span className="font-semibold">Fill in from</span><select className="field min-w-0 sm:!w-auto sm:max-w-[420px]" value={from} onChange={(e) => use(e.target.value, false)}>{list.map((r) => <option key={r.id} value={r.id}>{r.name || "Untitled resume"}</option>)}</select></label>}
        <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.5fr_1fr_1fr]">
          {FIELDS.map(([k, label, hint, max]) => <label key={k} className={k === "place" ? "lg:order-last" : ""}><span className="mb-1 block font-medium">{label}</span><input className="field h-[46px]" value={form[k]} placeholder={hint} maxLength={max} autoComplete="off" onChange={set(k)} /></label>)}
          <label><span className="mb-1 block font-medium">Your experience</span><select className="field h-[46px]" value={form.years} onChange={set("years")}>{YEARS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button className="btn btn-main max-sm:w-full" disabled={busy}>{busy ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <Search className="size-5" aria-hidden />}{busy ? "Searching" : "Search jobs"}</button>
          <p className="text-[15px] text-soft">{empty ? "This resume still has example text, so type what you are looking for." : list.length || !ready ? "Change anything before you search." : <>Free, no account needed. <Link className="font-semibold text-ink underline" href="/create">Make a resume</Link> and this fills itself in.</>}</p>
        </div>
      </form>
      {error && <p role="alert" className="mt-5 rounded-2xl bg-[#fbe6e4] px-5 py-4 text-danger">{error}</p>}
      <div aria-live="polite" aria-busy={busy}>
        {found && !fits.length && <div className="card mt-6 bg-white px-6 py-14 text-center"><h2 className="font-head text-2xl font-semibold">No jobs found</h2><p className="mt-1 text-soft">Try a shorter job title, a bigger city nearby, or leave the city empty to search all of India.</p></div>}
        {found && fits.length > 0 && <>
          <div className="mb-4 mt-10 flex flex-wrap items-end justify-between gap-4">
            <div><h2 className="font-head text-3xl font-semibold tracking-[-.025em]">{found.for.title || "Jobs for your skills"}{found.for.place && ` in ${found.for.place}`}</h2><p className="mt-1 text-soft">{found.wider ? "Few jobs have this exact title, so similar ones are here too. " : ""}Added in the last 30 days.</p></div>
            <div className="flex rounded-full bg-sand p-1" role="group" aria-label="Order">{[["Best match", false], ["Newest", true]].map(([l, v]) => <button key={String(l)} type="button" aria-pressed={newest === v} onClick={() => setNewest(v as boolean)} className={`min-h-10 rounded-full px-4 text-[15px] font-semibold ${newest === v ? "bg-white shadow-sm" : "text-soft"}`}>{l}</button>)}</div>
          </div>
          <ul className="space-y-3">{fits.map((f) => <Row key={f.job.id} f={f} skills={Boolean(found.for.skills)} />)}</ul>
          {found.more && <button type="button" className="btn btn-line mx-auto mt-8 !flex" disabled={busy} onClick={() => search(found.for, found.page + 1)}>{busy ? "Loading" : "Show more jobs"}</button>}
        </>}
      </div>
      <p className="mt-10 text-center text-[15px] text-soft">Jobs come from Adzuna. We do not check the employers. Never pay anyone to get a job or an interview.</p>
    </div>
  );
}

function Row({ f: { job, skills, asks, tooMuch }, skills: asked }: { f: Fit; skills: boolean }) {
  return (
    <li className="card grid gap-x-8 gap-y-4 bg-white p-5 sm:p-6 lg:grid-cols-[1fr_auto]">
      <div className="min-w-0">
        <h3 className="font-head text-xl font-semibold leading-snug tracking-[-.02em] [overflow-wrap:anywhere]">{job.title}</h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">{job.company && <span className="font-medium">{job.company}</span>}{job.place && <span className="inline-flex items-center gap-1 text-soft"><MapPin className="size-4 flex-none" aria-hidden />{job.place}</span>}</p>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 text-[15px]">{job.pay && <span className="font-semibold">{job.pay}</span>}{asks && <span className={tooMuch ? "font-medium text-danger" : ""}>{asks.min || asks.max ? `Asks for ${askedInWords(asks)}` : askedInWords(asks)}</span>}{job.full && <span>Full time</span>}<span className="text-soft">{ago(job.posted)}</span></p>
        <p className="mt-3 line-clamp-3 max-w-[80ch] text-pretty text-[15px] leading-relaxed text-soft [overflow-wrap:anywhere]">{job.text}</p>
        {asked && skills.length > 0 && <p className="mt-3 flex flex-wrap gap-1.5"><span className="sr-only">Your skills in this advert:</span>{skills.map((s) => <span key={s} className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-0.5 text-[15px] font-medium"><Check className="size-3.5" strokeWidth={3} aria-hidden />{s}</span>)}</p>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 lg:flex-col lg:items-end lg:justify-center">
        <a className="btn btn-main" href={job.url} target="_blank" rel="noopener nofollow">View and apply<ArrowUpRight className="size-[18px]" aria-hidden /><span className="sr-only">: {job.title}, opens in a new tab</span></a>
        {/* Adzuna asks for its name on every job, as a link at least 116 by 23 pixels. */}
        <a className="inline-flex min-h-7 min-w-[116px] items-center justify-center text-[15px] text-soft hover:underline" href="https://www.adzuna.in" target="_blank" rel="noopener">Jobs by&nbsp;<b className="text-ink">Adzuna</b></a>
      </div>
    </li>
  );
}
