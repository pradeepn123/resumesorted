import { Suspense } from "react";
import { LetterEditor } from "@/components/letter/LetterEditor";
import { hidden } from "@/lib/seo";
export const metadata = hidden("Cover letter");
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Suspense><LetterEditor id={id} /></Suspense>;
}
