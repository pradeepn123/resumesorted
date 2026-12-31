import { Check } from "lucide-react";
import Link from "next/link";
import { AI_FREE } from "@/lib/ai";
import { PLANS } from "@/lib/plans";
import { TEMPLATES } from "@/lib/templates";

const FREE = ["Build and edit as many resumes as you like", `Try all ${TEMPLATES.length} templates, with your photo if you like`, "Write a cover letter to match", "Import a PDF, Word or Excel resume, or your LinkedIn profile", "The score and job ad matching", `${AI_FREE} AI writing requests`];
const PAID = [{ ...PLANS.single, cta: "Create my resume" }, { ...PLANS.pass, cta: "Create my resume" }];
export function Prices() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr_1fr] lg:gap-5">
      <section className="card reveal bg-white p-6 sm:p-8"><h3 className="font-head text-2xl font-semibold">Building is free</h3><p className="display my-4 text-7xl">₹0</p><ul className="space-y-2.5">{FREE.map((f) => <li key={f} className="flex gap-3"><span className="mt-0.5 grid size-5 flex-none place-items-center rounded-full bg-lime"><Check className="size-3" strokeWidth={4} aria-hidden /></span>{f}</li>)}</ul></section>
      {PAID.map((p, i) => <section key={p.name} className={`card reveal flex flex-col p-6 sm:p-8 ${i ? "on-dark bg-ink text-white" : "bg-lime"}`}><h3 className="font-head text-2xl font-semibold">{p.name}</h3><p className="display my-4 text-7xl">₹{p.price}</p><p className="mb-8 leading-relaxed">{p.note}</p><Link className={`btn btn-lg go mt-auto max-sm:pl-5 !justify-between ${i ? "btn-lime" : "btn-main"}`} href="/create">{p.cta}</Link></section>)}
    </div>
  );
}
