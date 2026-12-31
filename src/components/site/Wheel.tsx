"use client";
import Link from "next/link";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { SAMPLE_DATA } from "@/lib/sample";
import { designFor, getTemplate, TEMPLATES } from "@/lib/templates";
import { Title } from "./Seen";
import { useProgress } from "./progress";

const ROW = ["botanica", "pulse", "poster", "harbour", "lagoon", "orbit", "prism", "studio", "mosaic"].map((id) => ({ id, name: "", updatedAt: 0, design: designFor(id), data: SAMPLE_DATA[getTemplate(id).who] }));
/** Resumes on the rim of a large wheel that turns as you scroll. */
export function Wheel() {
  const ref = useProgress<HTMLElement>();
  return (
    <section ref={ref} className="wrap pt-[clamp(72px,9vw,140px)]" style={{ ["--p" as string]: 0.5 }}>
      <div className="panel morning overflow-clip pt-[clamp(48px,6.5vw,96px)]">
      <div className="inner text-center"><Title className="mx-auto">{`${TEMPLATES.length} designs, all yours to try`}</Title><Link className="btn btn-main btn-lg mt-8" href="/templates">See all designs</Link></div>
      <div className="wheel relative mt-[clamp(36px,5vw,72px)] h-[calc(var(--w)*1.34)]" aria-hidden>
        {ROW.map((r, i) => <Link key={r.id} href="/templates" tabIndex={-1} className="spoke absolute left-1/2 top-4 block w-[var(--w)]" style={{ ["--i" as string]: i - (ROW.length - 1) / 2 }}><span className="paper tilt block overflow-hidden rounded-2xl"><ResumeThumb resume={r} /></span></Link>)}
      </div>
      </div>
    </section>
  );
}
