import { AiDraft } from "@/components/create/AiDraft";
import { SiteHeader } from "@/components/site/Chrome";
import { seo } from "@/lib/seo";
export const metadata = seo({ title: "AI resume builder: write a resume from your own words", description: "Describe your work and studies in your own words, and AI turns them into a first draft of your resume. You check every line and choose the design.", path: "/create/ai" });
export default function Page() { return (<><SiteHeader /><main><AiDraft /></main></>); }
