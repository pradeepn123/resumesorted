"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/lib/auth-client";
import { useResumes } from "@/lib/store";
import { dirty, forget } from "@/lib/sync";

/** This browser holds an account's resumes, but that account is no longer logged in here. Being offline does not count. */
export function useAway() {
  const { data, isPending, error } = useSession(), owner = useResumes((s) => s.owner);
  return Boolean(owner && !data && !isPending && !error);
}
export function Away() {
  const path = usePathname(), [sure, setSure] = useState(false);
  return (
    <div className="mx-auto max-w-[560px] px-5 py-[clamp(48px,10vh,110px)] text-center">
      <h1 className="display text-[clamp(32px,4.6vw,48px)]">You are logged out here</h1>
      <p className="mt-4 text-lg leading-relaxed text-soft">An account can be open on one device at a time. If you logged in somewhere else, that ended the login here. Log in again to continue. Your work is safe.</p>
      <Link className="btn btn-main btn-lg mt-7" href={`/login?next=${path}`}>Log in again</Link>
      {sure ? <p role="alert" className="mt-7 text-[15px]">Some changes on this device are not saved to the account yet and would be lost. <button className="font-semibold text-danger underline" onClick={forget}>Remove anyway</button></p>
        : <p className="mt-7 text-[15px] text-soft">Not your account? <button className="font-semibold text-ink underline" onClick={() => (dirty() ? setSure(true) : forget())}>Remove it from this browser</button></p>}
    </div>
  );
}
