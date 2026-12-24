import type { Metadata } from "next";
import { Checker } from "@/components/check/Checker";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
export const metadata: Metadata = { title: "Free resume checker", description: "Upload your resume to see its score, whether application software can read it, and the exact lines and places to fix." };
export default function Page() { return (<><SiteHeader /><main><Checker /></main><SiteFooter /></>); }
