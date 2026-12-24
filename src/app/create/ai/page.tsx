import type { Metadata } from "next";
import { AiDraft } from "@/components/create/AiDraft";
import { SiteHeader } from "@/components/site/Chrome";
export const metadata: Metadata = { title: "Write my resume with AI" };
export default function Page() { return (<><SiteHeader /><main><AiDraft /></main></>); }
