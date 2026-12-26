import { Wizard } from "@/components/create/Wizard";
import { hidden } from "@/lib/seo";
export const metadata = hidden("Create a resume");
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <Wizard id={(await params).id} />; }
