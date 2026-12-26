import { SiteHeader } from "@/components/site/Chrome";
import { Start } from "@/components/create/Start";
import { seo } from "@/lib/seo";
export const metadata = seo({ title: "Create a resume online, step by step", description: "Make a resume online one step at a time. Answer simple questions, pick a design and see your resume as you type. Free to build, no account needed.", path: "/create" });
export default function Page() { return (<><SiteHeader /><main><Start /></main></>); }
