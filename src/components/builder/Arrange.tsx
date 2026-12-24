"use client";
import { AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowUp } from "lucide-react";
import { alignOf, ALIGNS, canAlign, isArranged, nudge, RESET, setAlign, stepBy, type Part } from "@/lib/arrange";
import { shift } from "@/lib/edit-text";
import { getTemplate, photoShape } from "@/lib/templates";
import type { Design, Resume, ResumeData } from "@/lib/types";

const ICON = { left: AlignLeft, center: AlignCenter, right: AlignRight }, WORD = { left: "left", center: "centre", right: "right" };
export interface Tools { resume: Resume; set: (d: Partial<Design>) => void; edit: (fn: (d: ResumeData) => ResumeData) => void }
export const hasPhoto = (r: Resume) => Boolean(r.data.basics.photo) && photoShape(r.design) !== "off";
/** Up and down for one part, or undefined when it cannot go further. */
function mover({ resume: r, set, edit }: Tools, part: Part, dir: 1 | -1) {
  if (part === "contact") return undefined;
  if (part === "photo" || part === "text") { const to = nudge(r.design, part, stepBy(dir), hasPhoto(r)); return to && (() => set(to)); }
  const to = shift(r.data, part, dir, getTemplate(r.design.template).layout !== "single");
  return to && (() => edit(() => to));
}
/** Left, centre, right, up and down. On the page and in the Style tab. */
export function MoveButtons({ part, name, className, on, ...tools }: Tools & { part: Part; name: string; className: string; on: string }) {
  const { design } = tools.resume, now = alignOf(design, part), up = mover(tools, part, -1), down = mover(tools, part, 1);
  return (
    <>
      {canAlign(design, part) && ALIGNS.map((x) => { const I = ICON[x]; return <button key={x} type="button" className={`${className} ${now === x ? on : ""}`} aria-pressed={now === x} aria-label={`${name}: ${WORD[x]}`} title={WORD[x][0].toUpperCase() + WORD[x].slice(1)} onClick={() => tools.set(setAlign(design, part, x))}><I className="size-4" /></button>; })}
      {part !== "contact" && <><button type="button" className={className} disabled={!up} aria-label={`Move ${name} up`} title="Move up" onClick={up}><ArrowUp className="size-4" /></button>
      <button type="button" className={className} disabled={!down} aria-label={`Move ${name} down`} title="Move down" onClick={down}><ArrowDown className="size-4" /></button></>}
    </>
  );
}
/** Everything that can be moved, as a list. The way to do it on a phone or with a keyboard. */
export function ArrangePanel(tools: Tools) {
  const { resume: r, set } = tools, side = getTemplate(r.design.template).header === "sidebar";
  const rows: [Part, string][] = [...(hasPhoto(r) ? [["photo", "Photo"] as [Part, string]] : []), ["text", side ? "Name" : "Name and contact"], ...(side ? [["contact", "Contact"] as [Part, string]] : []), ...r.data.sections.filter((s) => s.visible).map((s) => [s.id, s.title] as [Part, string])];
  return (
    <>
      <p className="-mt-2 mb-3 text-[15px] text-soft">Choose left, centre or right, and move things up or down.<span className="hidden lg:inline"> You can also drag them on the page.</span></p>
      <ul className="divide-y divide-line">{rows.map(([part, name]) => <li key={part} className="flex flex-wrap items-center gap-x-2 py-1.5"><span className="min-w-0 flex-1 basis-24 truncate font-medium">{name}</span><span className="flex" role="group" aria-label={name}><MoveButtons {...tools} part={part} name={name} className="icon-btn !size-9 disabled:opacity-30" on="!bg-ink !text-white" /></span></li>)}</ul>
      {isArranged(r.design) && <button type="button" className="mt-3 font-medium underline" onClick={() => set(RESET)}>Put the photo and text back</button>}
    </>
  );
}
