import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { List, Part, Swaps } from "@/components/site/Guide";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { UseExample } from "@/components/site/UseExample";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo({ title: "Resume format for freshers, with an example", description: "The best resume format for freshers in India: which sections to use, in what order, what to write with no experience, and what to leave out.", path: "/resume-format-for-freshers" });
const ORDER = [
  ["Name and contact details", "Phone, a simple email address, your city, and LinkedIn or a portfolio if you have one."],
  ["Summary", "Two lines: what you studied, what you are good at and the job you want."],
  ["Education", "Newest first, with college, year and CGPA or percentage if it helps you."],
  ["Projects", "Two or three. Say what you made, what you used and what came of it."],
  ["Internships or work", "Part-time and family business work count too."],
  ["Skills", "Six to twelve that match the job advert."],
  ["Certificates, activities and languages", "Only the ones that help you get this job."],
];
export default function Page() {
  return (<><SiteHeader /><main>
    <JsonLd data={crumbs(["Resume format for freshers", "/resume-format-for-freshers"])} />
    <PageTop title="Resume format for freshers" side={<UseExample who="student" template="orbit" name="Fresher resume" />}>Use one page, one column, and your newest work first. Put education and projects above experience until you have had a full-time job.</PageTop>
    <article className="wrap !max-w-[820px] space-y-12 py-[clamp(40px,5vw,80px)]">
      <Part title="The order of sections"><ol className="list-decimal space-y-3 pl-6 marker:font-semibold">{ORDER.map(([t, d]) => <li key={t}><strong>{t}.</strong> {d}</li>)}</ol><p>If you have a good internship in the same field, move it above your projects.</p></Part>
      <Part title="Which format to choose"><p>Newest first, also called reverse chronological, is the safest choice. Recruiters know where to look and application software can usually follow it.</p><p>Some guides suggest a skills-only format for freshers. It can look as if you are hiding something, so list your skills but keep your education and projects with dates.</p></Part>
      <Part title="How to write a summary"><Swaps items={[["Seeking a challenging position in a reputed organisation where I can utilise my skills.", "Final-year computer science student looking for a software internship. I have shipped two projects used by people on campus."], ["Hardworking B.Com graduate looking for a job.", "B.Com graduate with Tally and GST training, looking for a junior accounts role in Pune. Kept the books for a family shop for two years."]]} /></Part>
      <Part title="No experience? Use these"><List items={["College projects, including your final-year project and what you did in it.", "Volunteering, NSS or NCC, and events you helped to run.", "Tutoring, freelance work and helping in a family business.", "Online courses, if you made something with what you learned."]} /></Part>
      <Part title="What to leave out"><List items={["Aadhaar, PAN and passport numbers. Share them only after an offer, when there is a real need.", "Father’s name, religion, caste and marital status, unless an official form asks for them.", "Full home address. Your city is enough.", "A signed declaration, unless the employer asks for one.", "Skills you could not answer a question about."]} /></Part>
      <Part title="Check before you send"><List items={["It fits on one page and the text is easy to read on a phone.", "Phone number and email are correct. Call the number once.", "The file name has your name, such as Rohan-Mehta-Resume.pdf.", "Someone else has read it for mistakes."]} /><p>See the <Link className="font-semibold underline" href="/resume-examples/fresher">full fresher resume example</Link>, or <Link className="font-semibold underline" href="/checker">check the resume you have</Link> for free.</p></Part>
    </article>
  </main><SiteFooter /></>);
}
