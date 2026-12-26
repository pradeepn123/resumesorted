import Link from "next/link";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { List, Part } from "@/components/site/Guide";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { SAMPLE_DATA } from "@/lib/sample";
import { crumbs, seo } from "@/lib/seo";
import { designFor, getTemplate } from "@/lib/templates";

export const metadata = seo({ title: "ATS-friendly resume: format, templates and free check", description: "What an ATS-friendly resume is, how to format one, and simple one-column templates to use. Check your own resume free, with no account.", path: "/ats-friendly-resume" });
const PICKS = ["plainspoken", "ledger", "margin", "summit"].map(getTemplate);
export default function Page() {
  return (<><SiteHeader /><main>
    <JsonLd data={crumbs(["ATS-friendly resume", "/ats-friendly-resume"])} />
    <PageTop title="How to make an ATS-friendly resume" side={<Link className="btn btn-main btn-lg go" href="/checker">Check my resume free</Link>}>An ATS is the software employers use to collect and search applications. A friendly resume is one it can read in the right order.</PageTop>
    <article className="wrap !max-w-[820px] space-y-12 py-[clamp(40px,5vw,80px)]">
      <Part title="How to format it"><List items={["Use one column. Some software reads across two columns and mixes the lines.", "Use plain headings: Experience, Education, Skills, Projects.", "Keep your name, phone and email as normal text, not inside a picture.", "Write dates the same way each time, such as Jun 2024 to Present.", "Send a PDF or Word file with text you can select. A scan or photo may be read as blank."]} /></Part>
      <Part title="How to use words from the job advert"><p>Recruiters search for the words in their own advert. If it says “accounts receivable” and you have done that work, use those words instead of “payment follow-up”.</p><p>Put each word where you used it, in a job or project. Do not hide extra words in white text. People can see them once the text is copied, and it looks dishonest.</p></Part>
      <Part title="Is there one ATS score?"><p>No. Every employer’s software is different, so no website can give you an official score or promise you will be shortlisted. A checker can still find real problems, such as text that cannot be read, missing contact details and lines without results.</p></Part>
      <Part title="Simple templates to start with"><p>These have one column and a clear reading order. You can switch off the photo in any of them.</p><ul className="grid grid-cols-2 gap-x-4 gap-y-8 pt-2 sm:gap-x-8">{PICKS.map((t) => <li key={t.id}><div className="paper overflow-hidden rounded-xl"><ResumeThumb resume={{ id: t.id, name: "", updatedAt: 0, design: { ...designFor(t.id), photo: "off" }, data: SAMPLE_DATA[t.who] }} /></div><h3 className="font-head mt-3 text-xl font-semibold">{t.name}</h3></li>)}</ul><Link className="btn btn-line btn-lg" href="/templates">See all templates</Link></Part>
      <Part title="Test it yourself"><p>Copy all the text from your resume file and paste it into a plain note. If the order is right and nothing is missing, most software should be able to read it too. The <Link className="font-semibold underline" href="/checker">free resume checker</Link> does this for you and shows which lines to fix.</p></Part>
    </article>
  </main><SiteFooter /></>);
}
