"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { authClient, useSession } from "@/lib/auth-client";
import { dirty, forget, push } from "@/lib/sync";

export async function logOut(): Promise<string> {
  await push();
  if (dirty()) return "Your latest changes are not saved to your account yet. Check your connection, then log out.";
  const r = await authClient.signOut();
  if (r.error) return "Logging out did not work. Try again.";
  forget(); window.location.assign("/"); return "";
}
export function UserMenu() {
  const { data, isPending } = useSession();
  const [open, setOpen] = useState(false), [error, setError] = useState(""), ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const off = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }, esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("pointerdown", off); window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("pointerdown", off); window.removeEventListener("keydown", esc); };
  }, []);
  if (isPending) return <span className="inline-block h-[38px] w-24" />;
  if (!data) return <Link className="btn btn-main btn-sm" href="/login">Log in</Link>;
  const item = "block w-full px-4 py-2.5 text-left hover:bg-wash";
  return (
    <div className="relative" ref={ref}>
      <button className="max-w-[160px] truncate py-2 font-bold" aria-expanded={open} onClick={() => setOpen(!open)}>{data.user.name} <span aria-hidden>▾</span></button>
      {open && <div className="paper absolute right-0 top-full z-40 text-ink w-60 overflow-hidden rounded-xl border border-line"><Link className={item} href="/dashboard">My resumes</Link><Link className={item} href="/invite">Invite friends</Link><Link className={item} href="/account">Account settings</Link><button className={`${item} border-t border-line`} onClick={async () => setError(await logOut())}>Log out</button>{error && <p role="alert" className="px-4 pb-3 text-sm text-danger">{error}</p>}</div>}
    </div>
  );
}
