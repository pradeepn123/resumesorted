import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";
export const metadata: Metadata = { title: "Choose a new password" };
export const dynamic = "force-dynamic";
export default function Page() { return <AuthPage mode="reset" />; }
