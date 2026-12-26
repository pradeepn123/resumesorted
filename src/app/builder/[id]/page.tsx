import { Suspense } from "react";
import { Builder } from "@/components/builder/Builder";
import { hidden } from "@/lib/seo";
export const metadata = hidden("Editor");
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Suspense><Builder id={id} /></Suspense>;
}
