import { Suspense } from "react";
import { SiteHeader } from "@/components/site/Chrome";
import { Glows } from "@/components/site/PageTop";
import { googleState } from "@/lib/server/auth";
import { mailReady } from "@/lib/server/mail";
import { AuthForm, type Mode } from "./AuthForm";
export const AuthPage = ({ mode, invited }: { mode: Mode; invited?: boolean }) => (
  <div className="relative isolate min-h-dvh overflow-clip"><Glows />
    <SiteHeader /><main className="grid place-items-center px-4 pb-16 pt-10"><Suspense><AuthForm mode={mode} google={googleState} mail={mailReady} invited={invited} /></Suspense></main>
  </div>
);
