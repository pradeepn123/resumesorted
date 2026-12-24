"use client";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const COLOURS = ["#ffb27a", "#cdc2fa", "#fbd0ab", "#c9ead9", "#0c1230"];
/** A short burst of paper when the last part is filled in. */
export function Cheer({ when }: { when: boolean }) {
  const before = useRef(when), [on, setOn] = useState(false);
  useEffect(() => { if (when && !before.current) setOn(true); before.current = when; }, [when]);
  useEffect(() => { if (!on) return; const t = setTimeout(() => setOn(false), 6000); return () => clearTimeout(t); }, [on]);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center px-4 lg:bottom-8">
      {on && <div className="relative">
        {Array.from({ length: 26 }, (_, i) => <span key={i} aria-hidden className="confetti absolute left-1/2 top-0 h-3.5 w-2 rounded-[2px]" style={{ background: COLOURS[i % 5], ["--x" as string]: `${(i - 12.5) * 22}px`, ["--y" as string]: `${-120 - ((i * 53) % 190)}px`, ["--r" as string]: `${(i * 97) % 720}deg`, animationDelay: `${(i % 6) * 0.03}s` }} />)}
        <div className="pop on-dark pointer-events-auto flex items-center gap-4 rounded-full bg-ink py-3 pl-6 pr-3 text-white shadow-2xl"><p><b className="font-semibold">Every part is filled in.</b> Nice work.</p><button className="grid size-9 flex-none place-items-center rounded-full hover:bg-white/20" aria-label="Close" onClick={() => setOn(false)}><X className="size-4" /></button></div>
      </div>}
    </div>
  );
}
export const Ring = ({ value }: { value: number }) => <svg viewBox="0 0 36 36" className="size-8" aria-hidden><circle cx="18" cy="18" r="14" fill="none" stroke="#e9e5d9" strokeWidth="6" /><circle cx="18" cy="18" r="14" fill="none" stroke="#0c1230" strokeWidth="6" strokeLinecap="round" pathLength="100" strokeDasharray={`${value} 100`} transform="rotate(-90 18 18)" className="transition-[stroke-dasharray] duration-500" /></svg>;
