"use client";
import Link from "next/link";
import { useSaveError } from "@/lib/store";
import { useSync } from "@/lib/sync";
export function SaveState() {
  const { state } = useSync(), failed = useSaveError((s) => s.failed);
  if (state === "guest") return failed ? null : <>Saved in this browser. <Link className="font-semibold text-ink underline" href="/signup?next=/dashboard">Create an account</Link> to keep it safe</>;
  return <>{state === "saving" ? "Saving" : state === "saved" ? "Saved to your account" : "Not saved to your account"}</>;
}
