import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { List, Part, Swaps } from "@/components/site/Guide";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { UseExample } from "@/components/site/UseExample";
import { EXAMPLES, getExample } from "@/lib/examples";
import { SAMPLE_DATA } from "@/lib/sample";
import { crumbs, seo } from "@/lib/seo";
import { designFor } from "@/lib/templates";

type Props = { params: Promise<{ job: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => EXAMPLES.map((e) => ({ job: e.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = getExample((await params).job);
  return e ? seo({ title: `${e.job} resume example`, description: e.description, path: `/resume-examples/${e.slug}` }) : {};
}
export default async function Page({ params }: Props) {
  const e = getExample((await params).job);
  if (!e) notFound();
  return (<><SiteHeader /><main>
    <JsonLd data={crumbs(["Resume examples", "/resume-examples"], [`${e.job} resume example`, `/resume-examples/${e.slug}`])} />
    <PageTop title={`${e.job} resume example`} side={<UseExample who={e.who} template={e.template} name={`${e.job} resume`} />}>{e.intro}</PageTop>
    <div className="wrap grid items-start gap-x-16 gap-y-12 py-[clamp(40px,5vw,80px)] lg:grid-cols-[1fr_1.1fr]">
      <div className="paper overflow-hidden rounded-xl lg:sticky lg:top-24"><ResumeThumb resume={{ id: e.slug, name: "", updatedAt: 0, design: designFor(e.template), data: SAMPLE_DATA[e.who] }} /></div>
      <div className="min-w-0 space-y-12">
        <Part title="Why this resume works"><List items={e.why} /></Part>
        <Part title="Turn duties into results"><Swaps items={e.swaps} /><p className="text-soft">Use your own true numbers. A careful estimate you can explain is fine; an invented one is not.</p></Part>
        <Part title={`${e.job} skills to list`}><dl className="space-y-3">{e.skills.map(([t, d]) => <div key={t}><dt className="font-semibold">{t}</dt><dd>{d}</dd></div>)}</dl><p className="text-soft">List only what you can do, and put the ones named in the job advert first.</p></Part>
        <Part title="What to add from your own work"><List items={e.add} /></Part>
        <Part title="What to leave out"><List items={e.avoid} /></Part>
        <Part title="Before you send it"><p><Link className="font-semibold underline" href="/checker">Check your resume free</Link> for missing details and layout problems, or read <Link className="font-semibold underline" href="/ats-friendly-resume">how to make it ATS-friendly</Link>. The person in this example is made up.</p></Part>
      </div>
    </div>
    <section className="wrap pb-[clamp(48px,6vw,96px)]"><h2 className="font-head text-2xl font-semibold">More resume examples</h2><ul className="mt-4 flex flex-wrap gap-2.5">{EXAMPLES.filter((x) => x !== e).map((x) => <li key={x.slug}><Link className="btn btn-line" href={`/resume-examples/${x.slug}`}>{x.job}</Link></li>)}</ul></section>
  </main><SiteFooter /></>);
}
