"use client";
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { FONTS, getTemplate } from "@/lib/templates";
import { PAGE_H, paginate } from "@/lib/paginate";
import type { Resume } from "@/lib/types";
import { buildBlocks, Header, LinksOn, type Block } from "./blocks";

export const PAD = 46;
type Layout = { main: string[][]; side: string[][] };

/** Black or white, whichever reads better on the accent. */
export function onColor(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? "#16181d" : "#ffffff";
}
/** Headers that fill the top of the page with colour, so the text below needs its own space. */
const FILLED = ["band", "strip"];
const pageStyle = (r: Resume) => ({
  "--rz-deep": `color-mix(in srgb, ${r.design.accent} 68%, ${onColor(r.design.accent) === "#ffffff" ? "#000" : "#fff"})`, "--rz-size": FONTS[r.design.font].size,
  "--rz-accent": r.design.accent, "--rz-on": onColor(r.design.accent), "--rz-scale": r.design.scale, "--rz-gap": r.design.spacing, "--rz-pad": `${PAD}px`,
  fontFamily: FONTS[r.design.font].css,
}) as CSSProperties;

function Page({ r, main, side, first, active }: { r: Resume; main: Block[]; side: Block[]; first: boolean; active?: string }) {
  const t = getTemplate(r.design.template);
  const col = (bs: Block[]) => bs.map((b) => <div key={b.key} data-section={b.section} data-part={b.part ?? b.section} className={[active === b.section && "rz-active", r.design.align?.[b.part ?? b.section] && `rz-al-${r.design.align[b.part ?? b.section]}`].filter(Boolean).join(" ") || undefined}>{b.node}</div>);
  const sideEl = t.layout !== "single" && <div className={`rz-side rz-side-${t.side}`}>{col(side)}</div>;
  return (
    <div className={`rz rz-page rz-t-${t.id} rz-${t.layout} rz-f-${r.design.font}${FILLED.includes(t.header) ? " rz-filled" : ""}`} style={pageStyle(r)}>
      {first && t.header !== "sidebar" && <div data-section="basics" className={active === "basics" ? "rz-active" : undefined}><Header r={r} t={t} /></div>}
      <div className="rz-cols">
        {t.layout === "left" && sideEl}
        <div className="rz-main">{col(main)}</div>
        {t.layout === "right" && sideEl}
      </div>
    </div>
  );
}

/** Measures every block off-screen and assigns it to an A4 page. */
export function usePages(r: Resume) {
  const ref = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [fonts, setFonts] = useState(0);
  const t = getTemplate(r.design.template);
  const blocks = useMemo(() => buildBlocks(r, t), [r, t]);

  useLayoutEffect(() => {
    const bump = () => setFonts((n) => n + 1);
    document.fonts.addEventListener("loadingdone", bump);
    return () => document.fonts.removeEventListener("loadingdone", bump);
  }, []);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const headerH = el.querySelector("[data-section=basics] .rz-header")?.parentElement?.getBoundingClientRect().height ?? 0;
    const read = (sel: string, bs: Block[]) => {
      const nodes = el.querySelector(sel)?.children ?? [];
      return bs.map((b, i) => ({ key: b.key, keep: b.keep, height: nodes[i]?.getBoundingClientRect().height ?? 0 }));
    };
    const rest = PAGE_H - PAD * 2, first = PAGE_H - headerH - PAD - (FILLED.includes(t.header) || t.header === "sidebar" ? PAD : 0);
    const next = { main: paginate(read(".rz-main", blocks.main), first, rest), side: paginate(read(".rz-side", blocks.side), first, rest) };
    setLayout((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
  }, [blocks, t, fonts, r.design]);

  const measurer = <div className="rz-measure" ref={ref} aria-hidden inert><Page r={r} main={blocks.main} side={blocks.side} first /></div>;
  const count = layout ? Math.max(layout.main.length, layout.side.length) : 1;
  const render = (active?: string) => Array.from({ length: count }, (_, i) => {
    const pick = (bs: Block[], keys?: string[]) => (layout ? bs.filter((b) => keys?.includes(b.key)) : bs);
    // Blocks added since the last measurement stay out until placed, for one frame at most.
    return <Page key={i} r={r} first={i === 0} active={active} main={pick(blocks.main, layout?.main[i])} side={pick(blocks.side, layout?.side[i])} />;
  });
  return { measurer, count, render };
}

/** First page only, scaled to the width of its container. Renders on the server too. */
export function ResumeThumb({ resume, className = "" }: { resume: Resume; className?: string }) {
  const t = getTemplate(resume.design.template);
  const { main, side } = buildBlocks(resume, t);
  return (
    <div className={`rz-thumb ${className}`} aria-hidden inert>
      <div className="rz-thumb-in"><LinksOn value={false}><Page r={resume} main={main} side={side} first /></LinksOn></div>
    </div>
  );
}
