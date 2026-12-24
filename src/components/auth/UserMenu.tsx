"use client";
import { ChevronDown } from "lucide-react";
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
  if (isPending) return <span className="inline-block h-[38px] w-16 sm:w-24" />;
  if (!data) return <Link className="btn btn-main btn-sm" href="/login">Log in</Link>;
  const item = "block w-full px-4 py-2.5 text-left hover:bg-wash";
  return (
    <div className="relative" ref={ref}>
      <button className={`flex h-10 max-w-[calc(100vw-286px)] items-center gap-1.5 rounded-full pl-2 pr-2 font-semibold transition-colors hover:bg-ink/5 sm:max-w-[220px] sm:pl-4 sm:pr-3 lg:max-w-[140px] xl:max-w-[220px] ${open ? "bg-ink/5" : ""}`} aria-expanded={open} onClick={() => setOpen(!open)}><span className="truncate">{data.user.name}</span><ChevronDown className={`size-[18px] flex-none transition-transform ${open ? "rotate-180" : ""}`} strokeWidth={2.25} aria-hidden /></button>
      {open && <div className="paper absolute right-0 top-[calc(100%+12px)] z-40 text-ink w-60 overflow-hidden rounded-xl border border-line"><Link className={item} href="/dashboard">My resumes</Link><Link className={item} href="/invite">Invite friends</Link><Link className={item} href="/account">Account settings</Link><button className={`${item} border-t border-line`} onClick={async () => setError(await logOut())}>Log out</button>{error && <p role="alert" className="px-4 pb-3 text-sm text-danger">{error}</p>}</div>}
    </div>
  );
}
