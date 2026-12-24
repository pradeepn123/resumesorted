import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { SITE } from "@/lib/site";
import { PageTop } from "@/components/site/PageTop";
export const metadata: Metadata = { title: "Contact us" };
export default function Page() { return (<><SiteHeader /><main><PageTop title="Tell us what went wrong, or what is missing">Stuck, found a mistake, or want a template we do not have? Write to us and say what you were trying to do.</PageTop><div className="wrap min-h-[36vh] py-14"><a className="btn btn-main btn-lg max-w-full !whitespace-normal py-3 text-center [overflow-wrap:anywhere]" href={`mailto:${SITE.email}`}>Email {SITE.email}</a><p className="mt-8 text-soft">If an imported file came out wrong, tell us which program made it. Please do not send your resume itself.</p></div></main><SiteFooter /></>); }
