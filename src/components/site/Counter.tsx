"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { count, stepFor, watchClicks } from "@/lib/count";
/** Tells the site owner how many people visit each day and how far they get. */
export function Counter() {
  const path = usePathname();
  useEffect(() => watchClicks(), []);
  useEffect(() => { count("visit"); const step = stepFor(path); if (step) count(step); }, [path]);
  return null;
}
