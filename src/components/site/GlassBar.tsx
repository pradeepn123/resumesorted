"use client";
import { useEffect, useState, type ReactNode } from "react";

/** The floating menu bar. Once the page moves under it, the glass thickens. */
export function GlassBar({ children }: { children: ReactNode }) {
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    const on = () => setMoved(scrollY > 24);
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return <nav aria-label="Main" data-moved={moved} className="glass glass-bar flex h-[60px] items-center gap-2 rounded-full pl-4 pr-2.5 sm:gap-3 sm:pl-5">{children}</nav>;
}
