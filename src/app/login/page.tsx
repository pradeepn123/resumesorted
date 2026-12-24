import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";
export const metadata: Metadata = { title: "Log in" };
export const dynamic = "force-dynamic";
export default function Page() { return <AuthPage mode="login" />; }
