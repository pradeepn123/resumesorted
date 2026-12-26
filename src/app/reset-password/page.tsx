import { AuthPage } from "@/components/auth/AuthPage";
import { hidden } from "@/lib/seo";
export const metadata = hidden("Choose a new password");
export const dynamic = "force-dynamic";
export default function Page() { return <AuthPage mode="reset" />; }
