"use client";
import { useEffect, useRef } from "react";

/** Writes how far an element has moved through the screen, 0 to 1, into its --p. */
export function useProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const set = () => {
      raf = 0; const el = ref.current; if (!el) return;
      const b = el.getBoundingClientRect();
      el.style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight - b.top) / (innerHeight + b.height))).toFixed(4));
    };
    const ask = () => { raf ||= requestAnimationFrame(set); };
    set(); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, []);
  return ref;
}
