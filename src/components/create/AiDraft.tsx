"use client";
import { LoaderCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { askAi } from "@/components/builder/AiHelp";
import { PageTop } from "@/components/site/PageTop";
import { PlanNote } from "@/components/site/plan";
import { useSession } from "@/lib/auth-client";
import { useResumes } from "@/lib/store";
import type { ResumeData } from "@/lib/types";

const KEY = "resumesorted-about";
export function AiDraft() {
  const { data: session, isPending } = useSession(), router = useRouter(), create = useResumes((s) => s.create);
  const [about, setAbout] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  // Kept through sign-up, for this tab only.
  useEffect(() => { const v = sessionStorage.getItem(KEY); if (v) setAbout(v); }, []);
  const change = (v: string) => { setAbout(v); sessionStorage.setItem(KEY, v); };
  const go = async () => {
    setBusy(true); setError("");
    try {
      const { data } = await askAi<{ data: ResumeData }>({ task: "draft", about });
      sessionStorage.removeItem(KEY);
      const works = data.sections.some((s) => s.type === "experience" && s.items.some((i) => i.title));
      router.push(`/builder/${create({ data, template: works ? "horizon" : "orbit" })}?ai=1`);
    } catch (e) { setError((e as Error).message); setBusy(false); }
  };
  return (
    <><PageTop title="Tell us about yourself">Write it the way you would tell a friend. The AI turns it into a first draft you can edit.</PageTop><PlanNote /><div className="wrap !max-w-[840px] pb-20 pt-10">
      <label className="label" htmlFor="about">Your studies, jobs, projects, skills and the job you want</label>
      <textarea id="about" className="field !text-[17px] !leading-relaxed" rows={10} maxLength={6000} value={about} onChange={(e) => change(e.target.value)} placeholder="I am Asha, a store supervisor in Pune. I have worked at a clothing shop for four years and lead a team of six. I set up a stock check that cut missing items by half. I finished my B.Com in 2021. I know Excel, billing and stock control. I want a store manager job." />
      {error && <p role="alert" className="mt-3 rounded-xl bg-[#fbe6e4] px-4 py-3 text-danger">{error}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        {isPending ? null : session ? <button className="btn btn-main btn-lg" disabled={busy || about.trim().length < 20} onClick={go}>{busy ? <LoaderCircle className="size-5 animate-spin" /> : <Sparkles className="size-5" />}{busy ? "Writing your draft" : "Write my resume"}</button>
          : <Link className="btn btn-main btn-lg" href="/signup?next=/create/ai">Create a free account to continue</Link>}
        <Link className="font-bold underline" href="/create">Do it step by step instead</Link>
      </div>
      <p className="mt-5 text-soft">{busy ? "This can take up to half a minute." : "The AI uses only what you tell it and leaves [blanks] for missing details. This counts as 3 AI requests."}</p>
    </div></>
  );
}
