"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Words } from "./PageTop";

/** Holds the animations inside it until it is on screen. */
export function useSeen<T extends HTMLElement>(margin = "0px 0px -22% 0px") {
  const ref = useRef<T>(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); o.disconnect(); } }, { rootMargin: margin });
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}
export function Seen({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return <div ref={ref} className={`${className} ${seen ? "" : "wait"}`}>{children}</div>;
}
/** Section heading: the words come up one after another. */
export function Title({ children, className = "" }: { children: string; className?: string }) {
  const [ref, seen] = useSeen<HTMLHeadingElement>("0px 0px -8% 0px");
  return <h2 ref={ref} className={`display text-[clamp(38px,5vw,72px)] ${className} ${seen ? "" : "wait"}`}><Words>{children}</Words></h2>;
}
