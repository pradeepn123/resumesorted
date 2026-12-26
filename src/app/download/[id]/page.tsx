import { Suspense } from "react";
import { DownloadPage } from "@/components/download/DownloadPage";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { googleState } from "@/lib/server/auth";
import { hidden } from "@/lib/seo";
export const metadata = hidden("Download your resume");
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <><SiteHeader /><main className="min-h-[70vh]"><Suspense><DownloadPage id={id} google={googleState} /></Suspense></main><SiteFooter start={false} /></>;
}
