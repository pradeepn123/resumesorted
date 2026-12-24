import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { Dashboard } from "@/components/site/Dashboard";
export const metadata: Metadata = { title: "My resumes" };
export default function Page() { return (<><SiteHeader /><main><Dashboard /></main><SiteFooter /></>); }
