import { Checker } from "@/components/check/Checker";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { seo } from "@/lib/seo";
export const metadata = seo({ title: "Free ATS resume checker", description: "Check your resume free. See its score, whether application software (ATS) can read it, and the exact lines and places to fix.", path: "/checker" });
export default function Page() { return (<><SiteHeader /><main><Checker /></main><SiteFooter /></>); }
