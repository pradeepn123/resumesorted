"use client";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { PageTop } from "@/components/site/PageTop";
import { PlanNote } from "@/components/site/plan";
import { useResumes } from "@/lib/store";
import { SAMPLE_DATA as DATA } from "@/lib/sample";
import { designFor, TEMPLATES } from "@/lib/templates";

const LEVELS = ["I am a student", "No experience yet", "Less than 3 years", "3 to 5 years", "5 to 10 years", "10 years or more"];
/** What usually suits each level, best first. */
const ORDER = [["orbit", "campus", "metro"], ["orbit", "metro", "harbour"], ["horizon", "atlas", "route"], ["horizon", "pulse", "atlas"], ["studio", "dispatch", "linen"], ["summit", "ledger", "linen"]];
export function Start() {
  const router = useRouter(), create = useResumes((s) => s.create);
  const [level, setLevel] = useState<number | null>(null), early = level !== null && level < 2;
  const list = level === null ? [] : [...TEMPLATES].sort((a, b) => { const r = (id: string) => { const i = ORDER[level].indexOf(id); return i < 0 ? 9 : i; }; return r(a.id) - r(b.id); });
  const start = (template: string) => {
    // The template opens with the same text it was shown with.
    router.push(`/create/${create({ template, data: DATA[early ? "student" : "sales"], name: "Untitled resume" })}`);
  };
  if (level === null) return (
    <><PageTop title="How long have you been working?">We use this to order your sections and suggest templates.</PageTop><PlanNote /><div className="wrap !max-w-[840px] pb-20 pt-10 text-center">
      <Link href="/create/ai" className="mb-10 flex items-center gap-4 rounded-2xl border-2 border-transparent bg-lime px-6 py-5 text-left transition-transform hover:-translate-y-1"><Sparkles className="size-7 flex-none " aria-hidden /><span><b className="block text-xl">Write it with AI</b><span>Describe yourself in a few sentences and get a first draft.</span></span></Link>
      <div className="grid gap-3 sm:grid-cols-2">{LEVELS.map((l, i) => <button key={l} className="min-h-[72px] rounded-2xl border-2 border-transparent bg-white px-5 text-lg font-semibold transition hover:-translate-y-1 hover:border-ink" onClick={() => setLevel(i)}>{l}</button>)}</div>
    </div></>
  );
  return (
    <>
      <PageTop title="Choose a template" side={<button className="btn btn-line" onClick={() => setLevel(null)}>Back</button>}>You can change it later without losing anything.</PageTop><PlanNote />
      <div className="wrap grid grid-cols-2 gap-x-4 gap-y-10 pb-20 pt-12 sm:gap-x-8 lg:grid-cols-4">
        {list.map((t, i) => <button key={t.id} className="group reveal min-w-0 self-start text-left" onClick={() => start(t.id)}><span className="paper tilt block overflow-hidden rounded-md ring-brand group-hover:ring-4"><ResumeThumb resume={{ id: t.id, name: "", updatedAt: 0, design: designFor(t.id), data: DATA[early ? "student" : "sales"] }} /></span><span className="mt-3 block text-lg font-bold">{t.name}{i < 3 && <span className="ml-2 rounded-full bg-[#ffb27a] px-2.5 py-0.5 text-sm font-semibold max-sm:ml-0 max-sm:block max-sm:w-fit">Suggested</span>}</span><span className="text-soft max-sm:mt-1 max-sm:block max-sm:text-[15px] max-sm:leading-snug">{t.note}</span></button>)}
      </div>
    </>
  );
}
