import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AuthPage } from "@/components/auth/AuthPage";
import { COOKIE } from "@/lib/rewards";
import { dbReady } from "@/lib/server/auth";
import { inviter } from "@/lib/server/rewards";
export const metadata: Metadata = { title: "Create an account" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const code = (await cookies()).get(COOKIE)?.value;
  const invited = code ? await dbReady().then(() => inviter(code)).then(Boolean, () => false) : false;
  return <AuthPage mode="signup" invited={invited} />;
}
