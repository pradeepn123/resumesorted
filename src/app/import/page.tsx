import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { ImportZone } from "@/components/site/ImportZone";
import { PageTop } from "@/components/site/PageTop";
import { PlanNote } from "@/components/site/plan";
import { seo } from "@/lib/seo";
export const metadata = seo({ title: "Import a resume or LinkedIn profile", description: "Turn your LinkedIn profile or an old PDF, Word or Excel resume into a new design. Import it free, check each section and edit it online.", path: "/import" });
const LINKEDIN = ["Open your own profile on LinkedIn on a computer.", "Under your name, choose Resources (or More), then Save to PDF.", "Add that file here."];
const NEXT = [["We sort it", "Jobs, studies, projects and skills go into their own sections."], ["You check it", "Read each section. Unusual layouts can put a line in the wrong place."], ["You restyle it", "Try any template without typing anything again."]];
export default function Page() {
  return (<><SiteHeader /><main>
    <PageTop title="Bring the resume you have">Add your file or LinkedIn profile. We read the text and sort it into sections, and you check it in the editor.</PageTop><PlanNote />
    <div className="wrap grid items-start gap-x-14 gap-y-12 py-12 lg:grid-cols-[1.6fr_1fr]">
      <ImportZone paste />
      <div className="space-y-5">
        <section className="card bg-lilac p-7"><h2 className="font-head text-2xl font-semibold">Import from LinkedIn</h2><ol className="mt-4 list-decimal space-y-2 pl-5">{LINKEDIN.map((s) => <li key={s}>{s}</li>)}</ol><p className="mt-4 text-[15px]">Works best when LinkedIn is set to English.</p></section>
        <section className="card bg-white p-7"><h2 className="font-head text-2xl font-semibold">What happens next</h2><dl className="mt-4 space-y-3">{NEXT.map(([t, d]) => <div key={t}><dt className="font-semibold">{t}</dt><dd className="text-soft">{d}</dd></div>)}</dl></section>
        <p className="px-1 text-[15px] text-soft">Your file is read once and not stored. Importing is free and needs no account.</p>
      </div>
    </div>
  </main><SiteFooter /></>);
}
