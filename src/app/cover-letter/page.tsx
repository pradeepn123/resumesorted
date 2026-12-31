import Link from "next/link";
import { LetterDialog, WriteLetter } from "@/components/letter/LetterStart";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { List, Part, Swaps } from "@/components/site/Guide";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { TemplateGallery } from "@/components/site/TemplateGallery";
import { PLANS } from "@/lib/plans";
import { crumbs, seo } from "@/lib/seo";
import { TEMPLATES } from "@/lib/templates";

export const metadata = seo({ title: "Cover letter templates and AI cover letter writer", description: `${TEMPLATES.length} cover letter templates that match your resume. Write yours with AI from your own resume, or start from an example. Free to write.`, path: "/cover-letter" });
export default function Page() {
  return (<><SiteHeader /><main>
    <JsonLd data={crumbs(["Cover letters", "/cover-letter"])} />
    <PageTop title="A cover letter that matches your resume" side={<WriteLetter />}>Pick a design, or let the AI write a first version from your resume and the job advert. Your resume and letter share one look.</PageTop>
    <div className="wrap pt-8 sm:pt-10"><TemplateGallery letter /></div>
    <article className="wrap !max-w-[820px] space-y-12 py-[clamp(56px,7vw,110px)]">
      <Part title="What to write"><List items={["First paragraph: the job, the company, and the one thing about you that fits it best.", "Middle: one or two short stories from your work, studies or projects, each with its result.", "Last paragraph: why you want to work there, an offer to talk, and a thank you.", "Keep it to one page, around 150 to 250 words."]} /></Part>
      <Part title="Say what happened, not what you are like"><Swaps items={[["I am a hard-working team player with excellent communication skills.", "I lead 12 sales executives across five cities, and we opened 40 new dealer accounts."], ["I have good knowledge of accounting.", "I reduced month-end closing from nine days to four."]]} /></Part>
      <Part title="Freshers can write one too"><p>Use a project, an internship, a college event or volunteer work in place of a job. Say what you did and what came of it. Then say what you want to learn and when you can start.</p></Part>
      <Part title="Do I need one?"><p>Send one when the advert asks for it, when you apply by email, or when something needs a sentence of explanation, such as a career change. If the form has no place for it, a short email with the same first paragraph is enough.</p></Part>
      <Part title="What does it cost?"><p>Writing it is free. The matching letter is included when you pay to download a resume, from ₹{PLANS.single.price}, as PDF and Word. <Link className="font-semibold underline" href="/pricing">See pricing</Link></p></Part>
    </article>
  </main><LetterDialog /><SiteFooter /></>);
}
