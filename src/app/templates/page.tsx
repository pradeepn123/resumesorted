import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { TemplateGallery } from "@/components/site/TemplateGallery";
import { PageTop } from "@/components/site/PageTop";
export const metadata: Metadata = { title: "Templates" };
export default function Page() {
  return (<><SiteHeader /><main><PageTop title="Pick a design you like">You can switch template, colour and font at any time and your text stays put.</PageTop><div className="wrap py-12"><TemplateGallery /></div></main><SiteFooter /></>);
}
