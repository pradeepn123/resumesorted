import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { Examples } from "@/components/site/Examples";
import { Title } from "@/components/site/Seen";
import { TemplateGallery } from "@/components/site/TemplateGallery";
import { PageTop } from "@/components/site/PageTop";
import { PlanNote } from "@/components/site/plan";
import { seo } from "@/lib/seo";
import { TEMPLATES } from "@/lib/templates";
export const metadata = seo({ title: "Resume templates for freshers and professionals", description: `${TEMPLATES.length} resume templates with and without a photo, including simple one-column designs for ATS. Change the colour, font and layout without retyping.`, path: "/templates" });
export default function Page() {
  return (<><SiteHeader /><main><PageTop title="Pick a design you like">You can switch template, colour and font at any time and your text stays put.</PageTop><PlanNote /><div className="wrap pt-8 sm:pt-10"><TemplateGallery /></div><section className="wrap py-[clamp(64px,8vw,120px)]"><div className="mb-[clamp(24px,3.4vw,44px)] flex flex-wrap items-end justify-between gap-x-10 gap-y-4"><Title className="max-w-[9em]">Start from a finished example</Title><p className="max-w-[22em] text-lg leading-relaxed text-soft">Open one that looks like you, then replace the words with your own. <Link className="font-semibold text-ink underline" href="/resume-examples">See why each one works</Link></p></div><Examples /></section></main><SiteFooter /></>);
}
