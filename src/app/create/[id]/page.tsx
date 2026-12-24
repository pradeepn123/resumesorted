import type { Metadata } from "next";
import { Wizard } from "@/components/create/Wizard";
export const metadata: Metadata = { title: "Create a resume" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <Wizard id={(await params).id} />; }
