"use client";
import { ArrowDown, ArrowUp, EyeOff, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { EditOn } from "@/components/resume/blocks";
import { shift, write } from "@/lib/edit-text";
import { PAGE_H, PAGE_W } from "@/lib/paginate";
import { FONTS, getTemplate } from "@/lib/templates";
import type { Design, FontId, Resume, ResumeData } from "@/lib/types";

const Step = ({ label, less, more, value, min, max, by, set }: { label: string; less: string; more: string; value: number; min: number; max: number; by: number; set: (n: number) => void }) => {
  const to = (n: number) => set(Math.min(max, Math.max(min, Math.round(n * 100) / 100)));
  return <div className="flex items-center" role="group" aria-label={label}><span className="pl-1 pr-0.5 text-[15px] font-medium">{label}</span><button className="icon-btn" aria-label={less} title={less} disabled={value <= min} onClick={() => to(value - by)}><Minus className="size-4" /></button><button className="icon-btn" aria-label={more} title={more} disabled={value >= max} onClick={() => to(value + by)}><Plus className="size-4" /></button></div>;
};
/** The most used style choices, always beside the page. */
export function StyleBar({ design, set, pages, fit, tooLong }: { design: Design; set: (d: Partial<Design>) => void; pages: number; fit: () => void; tooLong: boolean }) {
  return (
    <div className="z-20 hidden flex-none items-center gap-x-2.5 gap-y-1 bg-white px-3 py-2 2xl:gap-x-5 lg:flex lg:flex-wrap lg:justify-center xl:flex-nowrap" role="toolbar" aria-label="Quick style">
      <div className="flex items-center gap-2" role="group" aria-label="Colour">{getTemplate(design.template).swatches.map((c) => <button key={c} className="swatch !size-7" style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={c === design.accent} onClick={() => set({ accent: c })} />)}</div>
      <select aria-label="Font" className="h-10 rounded-full bg-cream px-3 text-[15px] font-medium" value={design.font} onChange={(e) => set({ font: e.target.value as FontId })}>{(Object.keys(FONTS) as FontId[]).map((f) => <option key={f} value={f}>{FONTS[f].name}</option>)}</select>
      <Step label="Text" less="Smaller text" more="Larger text" value={design.scale} min={0.8} max={1.25} by={0.05} set={(scale) => set({ scale })} />
      <Step label="Space" less="Less space" more="More space" value={design.spacing} min={0.5} max={1.7} by={0.1} set={(spacing) => set({ spacing })} />
      {pages > 1 ? <button className="btn btn-lime btn-sm" onClick={fit} title={tooLong ? "Shorten or hide a section" : undefined}>{tooLong ? `Still ${pages} pages` : "Fit to one page"}</button> : <span className="whitespace-nowrap pr-1 text-[15px] text-soft">1 page</span>}
    </div>
  );
}

type Box = { id: string; top: number; left: number; width: number; height: number };
/** The page itself. With a mouse you can type on it and move or hide whole sections. */
export function Canvas({ resume, pages, scale, edit, go }: { resume: Resume; pages: ReactNode[]; scale: number; edit: (fn: (d: ResumeData) => ResumeData) => void; go: (id: string) => void }) {
  const wrap = useRef<HTMLDivElement>(null), [box, setBox] = useState<Box | null>(null), [mouse, setMouse] = useState(false);
  const { data } = resume, two = getTemplate(resume.design.template).layout !== "single";
  useEffect(() => { const m = matchMedia("(min-width: 1024px) and (hover: hover)"), on = () => setMouse(m.matches); on(); m.addEventListener("change", on); return () => m.removeEventListener("change", on); }, []);
  // The frame belongs to one arrangement of the page, so it goes when that changes.
  useEffect(() => setBox(null), [data, resume.design, scale]);
  const over = (e: MouseEvent) => {
    if (!mouse || document.activeElement?.classList.contains("rz-edit")) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-section]"), id = el?.dataset.section;
    if (!el || !id || id === box?.id) return;
    const o = wrap.current!.getBoundingClientRect(), all = [...el.closest(".rz-page")!.querySelectorAll<HTMLElement>(`[data-section="${id}"]`)].filter((x) => x.closest(".rz-side") === el.closest(".rz-side")).map((x) => x.getBoundingClientRect());
    const left = Math.min(...all.map((r) => r.left)), top = Math.min(...all.map((r) => r.top)), right = Math.max(...all.map((r) => r.right)), bottom = Math.max(...all.map((r) => r.bottom));
    setBox({ id, top: top - o.top, left: left - o.left, width: right - left, height: bottom - top });
  };
  const click = (e: MouseEvent) => {
    const t = e.target as HTMLElement, id = t.closest<HTMLElement>("[data-section]")?.dataset.section;
    if (t.closest("a")) e.preventDefault();
    if (id) go(id);
  };
  const section = data.sections.find((s) => s.id === box?.id), up = section && shift(data, section.id, -1, two), down = section && shift(data, section.id, 1, two), tool = "grid size-8 place-items-center rounded-full hover:bg-white/20 disabled:opacity-35";
  return (
    <div ref={wrap} className="relative mx-auto" style={{ width: PAGE_W * scale }} onMouseOver={over} onMouseLeave={() => setBox(null)}>
      <EditOn.Provider value={mouse ? (spot, v) => edit((d) => write(d, spot, v)) : null}>
        <div className="rz-canvas flex flex-col gap-6" onClick={click}>
          {pages.map((p, i) => <div key={i} className="paper overflow-hidden rounded-md" style={{ width: PAGE_W * scale, height: PAGE_H * scale }}><div style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: PAGE_W }}>{p}</div></div>)}
        </div>
      </EditOn.Provider>
      {box && <div className="pointer-events-none absolute z-10 rounded-lg border-2 border-ink/70" style={{ top: box.top - 7, left: box.left - 7, width: box.width + 14, height: box.height + 14 }}>
        {section && <div className="on-dark pointer-events-auto absolute -top-[18px] right-2 flex rounded-full bg-ink p-0.5 text-white shadow-lg">
          <button className={tool} disabled={!up} aria-label={`Move ${section.title} up`} title="Move up" onClick={() => up && edit(() => up)}><ArrowUp className="size-4" /></button>
          <button className={tool} disabled={!down} aria-label={`Move ${section.title} down`} title="Move down" onClick={() => down && edit(() => down)}><ArrowDown className="size-4" /></button>
          <button className={tool} aria-label={`Hide ${section.title}`} title="Hide" onClick={() => edit((d) => ({ ...d, sections: d.sections.map((s) => (s.id === section.id ? { ...s, visible: false } : s)) }))}><EyeOff className="size-4" /></button>
        </div>}
      </div>}
    </div>
  );
}
