import { Suspense } from "react";
import { JobsPage } from "@/components/jobs/JobsPage";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { PageTop } from "@/components/site/PageTop";
import { notFound } from "next/navigation";
import { hidden, seo } from "@/lib/seo";
import { JOBS_ON } from "@/lib/site";
export const metadata = !JOBS_ON ? hidden("Page not found") : seo({ title: "Find jobs that fit your resume", description: "Search jobs across India by title, skills, experience and place. The jobs that fit your resume best come first. Free, no account needed.", path: "/jobs" });
export default function Page() { if (!JOBS_ON) notFound(); return (<><SiteHeader /><main><PageTop title="Jobs that fit your resume">Search by job title, skills, experience and place. The best matches come first.</PageTop><Suspense><JobsPage /></Suspense></main><SiteFooter start={false} /></>); }
