import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { ImportZone } from "@/components/site/ImportZone";
import { PageTop } from "@/components/site/PageTop";
export const metadata: Metadata = { title: "Import a resume" };
export default function Page() {
  return (<><SiteHeader /><main><PageTop title="Bring the resume you have">We read the text and sort it into sections. You check it in the editor.</PageTop><div className="wrap !max-w-[820px] py-12"><ImportZone paste /></div></main><SiteFooter /></>);
}
