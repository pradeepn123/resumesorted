import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";
export const metadata: Metadata = { title: "Reset your password" };
export const dynamic = "force-dynamic";
export default function Page() { return <AuthPage mode="forgot" />; }
