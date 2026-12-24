"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { day } from "@/components/download/access";
import { useSession } from "@/lib/auth-client";

export interface Plan { points: number; pass: { left: number; until: number } | null; covered: Record<string, number> }
/** What the logged-in person has paid for. Null for guests and while finding out. */
export function usePlan() {
  const { data } = useSession(), id = data?.user.id, [s, setS] = useState<Plan | null>(null);
  useEffect(() => { if (id) void fetch("/api/pay/status").then((r) => (r.ok ? r.json() : null)).then(setS).catch(() => {}); }, [id]);
  return id ? s : null;
}
/** Says so before someone starts a new resume that their one-resume plan does not cover. */
export function PlanNote() {
  const s = usePlan(), ends = s && !s.pass ? Object.values(s.covered) : [];
  if (!ends.length) return null;
  return <div className="wrap pt-4"><p role="status" className="card bg-lime px-6 py-4">Your plan covers {ends.length === 1 ? "one resume" : `${ends.length} resumes`} until {day(Math.max(...ends))}. You can make and edit a new one, but you will need a plan to download it. <Link className="font-semibold underline" href="/dashboard">My resumes</Link></p></div>;
}
