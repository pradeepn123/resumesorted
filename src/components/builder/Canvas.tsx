"use client";
import { EyeOff, GripVertical, Minus, Plus } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { EditOn } from "@/components/resume/blocks";
import { ALIGNS, canAlign, dropAt, type Part } from "@/lib/arrange";
import { moveBefore, write } from "@/lib/edit-text";
import { PAGE_H, PAGE_W } from "@/lib/paginate";
import { FONTS, getTemplate, photoShape } from "@/lib/templates";
import { hasPhoto, MoveButtons } from "./Arrange";
import type { Align, Design, FontId, Resume, ResumeData } from "@/lib/types";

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

type Rect = { top: number; left: number; width: number; height: number };
type Box = Rect & { part: Part; side: boolean };
/** Something being dragged: how far, and where it would land. */
type Drag = { part: Part; dx: number; dy: number; host: Rect; x?: Align; before?: string | null; line?: number };
const NAMES = { left: "Left", center: "Centre", right: "Right" };
const union = (rs: DOMRect[], o: DOMRect): Rect => { const l = Math.min(...rs.map((r) => r.left)), t = Math.min(...rs.map((r) => r.top)); return { left: l - o.left, top: t - o.top, width: Math.max(...rs.map((r) => r.right)) - l, height: Math.max(...rs.map((r) => r.bottom)) - t }; };
/** The page itself. With a mouse you can type on it, and move or hide its parts. */
export function Canvas({ resume, pages, scale, set, edit, go }: { resume: Resume; pages: ReactNode[]; scale: number; set: (d: Partial<Design>) => void; edit: (fn: (d: ResumeData) => ResumeData) => void; go: (id: string) => void }) {
  const wrap = useRef<HTMLDivElement>(null), [box, setBox] = useState<Box | null>(null), [mouse, setMouse] = useState(false), [drag, setDrag] = useState<Drag | null>(null), moved = useRef(false), stop = useRef<(() => void) | null>(null);
  const { data, design } = resume;
  useEffect(() => { const m = matchMedia("(min-width: 1024px) and (hover: hover)"), on = () => setMouse(m.matches); on(); m.addEventListener("change", on); return () => m.removeEventListener("change", on); }, []);
  useEffect(() => () => stop.current?.(), []);
  const measure = useCallback((part: Part, side: boolean): Box | null => {
    const w = wrap.current, all = w ? [...w.querySelectorAll<HTMLElement>(`[data-part="${part}"]`)].filter((x) => Boolean(x.closest(".rz-side")) === side && !x.querySelector("[data-part]")) : [];
    return w && all.length ? { part, side, ...union(all.map((x) => x.getBoundingClientRect()), w.getBoundingClientRect()) } : null;
  }, []);
  // The frame follows its part when the page changes, so a button can be pressed again and again. Pages settle one frame later.
  useEffect(() => {
    const again = () => setBox((b) => b && measure(b.part, b.side)); again();
    const f = requestAnimationFrame(again); return () => cancelAnimationFrame(f);
  }, [data, design, scale, measure]);
  const over = (e: MouseEvent) => {
    if (!mouse || drag || document.activeElement?.classList.contains("rz-edit")) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-part]"), part = el?.dataset.part, side = Boolean(el?.closest(".rz-side"));
    if (part && (part !== box?.part || side !== box.side)) setBox(measure(part, side));
  };
  const click = (e: MouseEvent) => {
    const t = e.target as HTMLElement, id = t.closest<HTMLElement>("[data-section]")?.dataset.section;
    if (t.closest("a")) e.preventDefault();
    if (moved.current) { moved.current = false; return; }
    if (id) go(id);
  };
  const begin = (e: PointerEvent, part: Part) => {
    const w = wrap.current, start = box?.part === part ? box : measure(part, part === "photo" && Boolean((e.target as HTMLElement).closest(".rz-side")));
    if (!w || !start || !mouse || e.button !== 0) return;
    e.preventDefault(); stop.current?.();
    const head = part === "photo" || part === "text", o = w.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY;
    const first = w.querySelector(`${start.side ? ".rz-side " : ""}[data-part="${part}"]`), column = first?.closest(".rz-header") ?? first?.closest(".rz-side, .rz-main");
    if (!column) return;
    const host = union([column.getBoundingClientRect()], o);
    // The sections in the same column, top to bottom.
    const others = head ? [] : data.sections.filter((s) => s.id !== part).map((s) => measure(s.id, start.side)).filter((b): b is Box => b !== null).sort((a, b) => a.top - b.top);
    let now: Drag | null = null; moved.current = false;
    const move = (ev: globalThis.PointerEvent) => {
      const p = w.getBoundingClientRect(), dx = ev.clientX - x0, dy = ev.clientY - y0 + (o.top - p.top);
      if (!now && Math.hypot(dx, dy) < 5) return;
      const at = (ev.clientX - p.left - host.left) / host.width, y = ev.clientY - p.top;
      if (head) now = { part, dx, dy, host, x: at < 1 / 3 ? "left" : at > 2 / 3 ? "right" : "center" };
      else { const next = others.find((b) => y < b.top + b.height / 2), last = others.at(-1); now = { part, dx: 0, dy, host, before: next?.part ?? null, line: next ? next.top - 5 : last ? last.top + last.height + 5 : start.top }; }
      setBox(start); setDrag(now);
    };
    const end = (keep: boolean) => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", cancel); window.removeEventListener("keydown", key); stop.current = null;
      setDrag(null);
      if (!now) return;
      // The click that ends a drag should not open the form. It may land elsewhere, so forget it right after.
      moved.current = true; setTimeout(() => { moved.current = false; }, 0);
      if (!keep) return;
      if (head) set(dropAt(design, part, now.x!, now.dy / scale, hasPhoto(resume)));
      else edit((d) => moveBefore(d, part, now!.before ?? null));
    };
    const up = () => end(true), cancel = () => end(false), key = (ev: KeyboardEvent) => { if (ev.key === "Escape") end(false); };
    stop.current = cancel;
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", cancel); window.addEventListener("keydown", key);
  };
  const section = data.sections.find((s) => s.id === box?.part), name = section?.title ?? (box?.part === "photo" ? "photo" : box?.part === "contact" ? "contact" : "name"), tool = "grid size-8 flex-none place-items-center rounded-full hover:bg-white/20 disabled:opacity-35";
  const width = PAGE_W * scale, bar = box && (section ? 7 : box.part === "contact" || !canAlign(design, box.part) ? 3 : 6) * 32 + 4;
  return (
    <div ref={wrap} className={`relative mx-auto ${drag ? "cursor-grabbing select-none" : ""}`} style={{ width }} onMouseOver={over} onMouseLeave={() => !drag && setBox(null)}>
      <EditOn.Provider value={mouse ? (spot, v) => edit((d) => write(d, spot, v)) : null}>
        <div className="rz-canvas flex flex-col gap-6" onClick={click} onPointerDown={(e) => { if ((e.target as HTMLElement).closest(".rz-photo")) begin(e, "photo"); }}>
          {pages.map((p, i) => <div key={i} className="paper overflow-hidden rounded-md" style={{ width, height: PAGE_H * scale }}><div style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: PAGE_W }}>{p}</div></div>)}
        </div>
      </EditOn.Provider>
      {drag?.x && <div className="pointer-events-none absolute z-10 grid grid-cols-3 gap-1.5 p-1.5" style={drag.host} aria-hidden>{ALIGNS.map((x) => <span key={x} className={`grid place-items-end justify-center rounded-lg border-2 border-dashed p-1.5 ${drag.x === x ? "border-ink bg-lime/70" : "border-ink/40 bg-white/40"}`}><b className={`rounded-full px-2.5 py-0.5 text-xs ${drag.x === x ? "bg-ink text-white" : "bg-white text-ink"}`}>{NAMES[x]}</b></span>)}</div>}
      {drag?.line !== undefined && <div className="pointer-events-none absolute z-10 h-1 rounded-full bg-ink" style={{ top: drag.line - 2, left: drag.host.left + 8, width: drag.host.width - 16 }} aria-hidden />}
      {box && <div className={`pointer-events-none absolute z-10 rounded-lg border-2 border-ink/70 ${drag ? "bg-white/50" : ""}`} style={{ top: box.top - 7, left: box.left - 7, width: box.width + 14, height: box.height + 14, transform: drag ? `translate(${drag.dx}px, ${drag.dy}px)` : undefined }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {drag?.part === "photo" && <img src={data.basics.photo} alt="" className={`m-[5px] size-[calc(100%-10px)] object-cover ${photoShape(design) === "circle" ? "rounded-full" : "rounded-md"}`} />}
        {!drag && <div role="toolbar" aria-label={`Move ${name}`} className="on-dark pointer-events-auto absolute -top-[18px] flex rounded-full bg-ink p-0.5 text-white shadow-lg" style={{ left: Math.min(Math.max(box.width + 6 - bar!, 7 - box.left), width - box.left - bar!) }}>
          {box.part !== "contact" && <button type="button" className={`${tool} cursor-grab touch-none`} aria-label={`Drag ${name}`} title="Drag to move" onPointerDown={(e) => begin(e, box.part)}><GripVertical className="size-4" /></button>}
          <MoveButtons resume={resume} set={set} edit={edit} part={box.part} name={name} className={tool} on="bg-white/25" />
          {section && <button type="button" className={tool} aria-label={`Hide ${section.title}`} title="Hide" onClick={() => edit((d) => ({ ...d, sections: d.sections.map((s) => (s.id === section.id ? { ...s, visible: false } : s)) }))}><EyeOff className="size-4" /></button>}
        </div>}
      </div>}
    </div>
  );
}
