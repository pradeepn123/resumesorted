"use client";
import Link from "next/link";
import { useState } from "react";
import { lasts, PLANS, type PlanId } from "@/lib/plans";
import { TEMPLATES } from "@/lib/templates";
import { Title, useSeen } from "./Seen";

const { pass } = PLANS;
const PICK: { id: PlanId; name: string; note: string; line: string; after: string }[] = [
  { id: "single", name: PLANS.single.name, note: `Download your resume in it for ${lasts("single")}`, line: "Download in 1 template", after: `Edit your resume and download it again in that template as often as you like for ${lasts("single")}` },
  { id: "pass", name: pass.name, note: `One resume or several, for ${lasts("pass")}`, line: `Download in ${pass.templates} templates`, after: `Use the ${pass.templates} for one resume or for different ones, and download them again as often as you like for ${lasts("pass")}` },
];
const FREE = ["Build and edit", `Try all ${TEMPLATES.length} designs`, "Import your old resume", "Score and ATS check"];
const Row = ({ name, price }: { name: string; price: number }) => <div className="flex items-baseline gap-3"><dt>{name}</dt><span className="flex-1 border-b-2 border-dotted border-ink/25" aria-hidden /><dd className="font-semibold tabular-nums">₹{price}</dd></div>;

/** Pick what you need and the bill prints: everything is ₹0 except the download. */
export function Bill() {
  const [ref, seen] = useSeen<HTMLDivElement>("0px 0px -30% 0px"), [id, setId] = useState<PlanId>("single");
  const p = PICK.find((x) => x.id === id)!, price = PLANS[id].price;
  return (
    <section className="wrap py-[clamp(72px,9vw,140px)]">
      <div ref={ref} className={`panel grid overflow-clip bg-ink text-white lg:grid-cols-[1.15fr_1fr] ${seen ? "" : "wait"}`}>
        <div className="on-dark flex flex-col items-start px-[clamp(20px,4.5vw,72px)] pb-12 pt-[clamp(44px,6vw,88px)] lg:pb-[clamp(44px,6vw,88px)]">
          <Title className="max-w-[8em]">Pay once, only to download</Title>
          <p className="mt-5 max-w-[27em] text-lg leading-relaxed text-white/75">Build your whole resume first. Pay when you are happy with it.</p>
          <fieldset className="mt-9 w-full max-w-[520px] space-y-2.5"><legend className="sr-only">How many templates do you need?</legend>
            {PICK.map((x) => <label key={x.id} className="flex cursor-pointer items-center gap-4 rounded-3xl border-2 border-white/20 px-4 py-4 transition-colors hover:border-white/50 has-checked:border-lime has-checked:bg-white/8 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-lime sm:px-6">
              <input type="radio" name="plan" className="peer sr-only" checked={x.id === id} onChange={() => setId(x.id)} />
              <span className="grid size-6 flex-none place-items-center rounded-full border-2 border-white/50 peer-checked:border-lime peer-checked:[&>span]:scale-100" aria-hidden><span className="size-3 scale-0 rounded-full bg-lime transition-transform" /></span>
              <span className="min-w-0 flex-1"><span className="block text-xl font-semibold">{x.name}</span><span className="block text-[15px] leading-snug text-white/70">{x.note}</span></span>
              <span className="font-head text-[clamp(28px,3vw,38px)] font-semibold tabular-nums">₹{PLANS[x.id].price}</span>
            </label>)}
          </fieldset>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3"><Link className="btn btn-lime btn-lg go" href="/create">Start for free</Link><Link className="py-2 font-semibold underline" href="/pricing">Compare the plans</Link></div>
        </div>
        <div className="flex justify-center px-[clamp(20px,4vw,60px)] pb-12 lg:items-start lg:pb-16">
          <div key={id} className="bill unroll w-full max-w-[430px] bg-white px-[clamp(20px,2.8vw,38px)] pb-14 pt-9 text-ink lg:pt-16" style={{ animationDuration: ".9s" }}>
            <p className="font-head text-2xl font-semibold tracking-[-.02em]">What you pay</p>
            <dl className="mt-6 space-y-3.5 text-[17px]">{FREE.map((n) => <Row key={n} name={n} price={0} />)}<Row name={p.line} price={price} />
              <div className="!mt-6 flex items-end justify-between gap-4 border-t-2 border-ink pt-5"><dt className="pb-2 text-xl font-semibold">Total, once</dt><dd className="display pop text-[clamp(64px,7vw,96px)] !leading-none tabular-nums" style={{ animationDelay: ".55s" }}>₹{price}</dd></div>
            </dl>
            <p className="mt-5 text-[15px] leading-relaxed text-soft">{p.after}. No subscription, nothing renews.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
