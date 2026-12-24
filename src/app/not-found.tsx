import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { PageTop } from "@/components/site/PageTop";
export const metadata: Metadata = { title: "Page not found" };
export default function NotFound() { return (<><SiteHeader /><main className="pb-12"><PageTop title="This page does not exist" side={<><Link className="btn btn-line" href="/dashboard">My resumes</Link><Link className="btn btn-main" href="/">Go to the home page</Link></>}>The link may be old, or have a typing mistake in it.</PageTop></main><SiteFooter /></>); }
