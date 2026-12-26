import Link from "next/link";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { EXAMPLES } from "@/lib/examples";
import { SAMPLE_DATA } from "@/lib/sample";
import { crumbs, seo } from "@/lib/seo";
import { designFor } from "@/lib/templates";

export const metadata = seo({ title: "Resume examples for freshers and experienced people", description: "Full resume examples for freshers, developers, data analysts, teachers, nurses, sales managers and accountants in India. See why each works, then edit it.", path: "/resume-examples" });
export default function Page() {
  return (<><SiteHeader /><main>
    <JsonLd data={crumbs(["Resume examples", "/resume-examples"])} />
    <PageTop title="Resume examples by job">Read a finished resume, see why it works, then open it and replace the words with your own.</PageTop>
    <ul className="wrap grid grid-cols-2 gap-x-4 gap-y-10 py-[clamp(40px,5vw,80px)] sm:gap-x-8 sm:gap-y-14 lg:grid-cols-3 xl:grid-cols-4">
      {EXAMPLES.map((e) => <li key={e.slug} className="min-w-0"><Link className="group block" href={`/resume-examples/${e.slug}`}><span className="paper tilt block overflow-hidden rounded-lg sm:rounded-xl"><ResumeThumb resume={{ id: e.slug, name: "", updatedAt: 0, design: designFor(e.template), data: SAMPLE_DATA[e.who] }} /></span><h2 className="font-head mt-4 text-lg font-semibold leading-tight tracking-[-.02em] group-hover:underline sm:text-[22px]">{e.job} resume example</h2></Link></li>)}
    </ul>
    <p className="wrap pb-[clamp(48px,6vw,96px)] text-lg">First job? Start with the <Link className="font-semibold underline" href="/resume-format-for-freshers">resume format for freshers</Link>. Prefer to begin with a design? <Link className="font-semibold underline" href="/templates">See all templates</Link>.</p>
  </main><SiteFooter /></>);
}
