"use client";
import type { Check } from "@/lib/check";
import type { Box, FilePage } from "@/lib/file-facts";

export interface Pin { check: Check; n: number; marks: (Box & { page: number })[] }
/** Draws the uploaded pages from their text positions, with the problem spots marked. */
export function PageMap({ pages, pins, picked, pick }: { pages: FilePage[]; pins: Pin[]; picked: string; pick: (id: string) => void }) {
  return (
    <div className="space-y-5">{pages.map((p, page) => {
      const taken: number[] = [];
      return (
        <figure key={page} className="paper overflow-hidden rounded-md">
          <svg viewBox={`0 0 ${p.w} ${p.h}`} className="block w-full" role="group" aria-label={`Page ${page + 1} of your file`}>
            {pins.map((n) => { const on = n.check.id === picked; return n.marks.filter((m) => m.page === page).map((m, i) => <rect key={`${n.check.id}${i}`} data-mark={n.check.id} x={m.x - 3} y={m.y - 2} width={Math.max(4, m.w + 6)} height={Math.max(4, m.h * (m.h > 60 ? 1 : 1.2) + 4)} rx={3} className={on ? (m.h > 200 ? "fill-peach/35 stroke-ink" : "fill-peach stroke-ink") : m.h > 200 ? "fill-peach/15" : "fill-peach/50"} strokeWidth={1.2} />); })}
            {p.pictures.filter((i) => i.w * i.h > p.w * p.h * 0.001).map((i, k) => <g key={k}><rect x={i.x} y={i.y} width={i.w} height={i.h} className="fill-lilac/70" />{i.w > 50 && <text x={i.x + i.w / 2} y={i.y + i.h / 2 + 3} textAnchor="middle" fontSize={10} className="fill-ink">Picture</text>}</g>)}
            <g aria-hidden>{p.lines.map((l, i) => <text key={i} x={l.x} y={l.y + l.h * 0.8} fontSize={l.h} textLength={l.w > 2 ? l.w : undefined} lengthAdjust="spacingAndGlyphs" className="fill-ink">{l.text}</text>)}</g>
            {pins.map((n) => {
              const m = n.marks.find((x) => x.page === page); if (!m) return null;
              // Badges sit in the right margin, moved down when two would overlap.
              let y = Math.min(Math.max(14, m.y + Math.min(m.h, 14) / 2), p.h - 14); while (taken.some((t) => Math.abs(t - y) < 23)) y += 23;
              taken.push(y); const on = n.check.id === picked, x = p.w - 15;
              return <g key={n.check.id} role="button" tabIndex={0} aria-label={`${n.n}: ${n.check.label}`} className="cursor-pointer outline-offset-2" onClick={() => pick(n.check.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(n.check.id); } }}><circle cx={x} cy={y} r={11} className={on ? "fill-ink" : "fill-peach stroke-ink"} strokeWidth={1} /><text x={x} y={y + 4} textAnchor="middle" fontSize={11.5} fontWeight={700} className={on ? "fill-lime" : "fill-ink"}>{n.n}</text></g>;
            })}
          </svg>
        </figure>
      );
    })}</div>
  );
}
