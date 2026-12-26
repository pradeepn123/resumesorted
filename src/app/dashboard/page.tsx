import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { Dashboard } from "@/components/site/Dashboard";
import { hidden } from "@/lib/seo";
export const metadata = hidden("My resumes");
export default function Page() { return (<><SiteHeader /><main><Dashboard /></main><SiteFooter /></>); }
