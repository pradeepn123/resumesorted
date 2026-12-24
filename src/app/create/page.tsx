import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/Chrome";
import { Start } from "@/components/create/Start";
export const metadata: Metadata = { title: "Create a resume" };
export default function Page() { return (<><SiteHeader /><main><Start /></main></>); }
