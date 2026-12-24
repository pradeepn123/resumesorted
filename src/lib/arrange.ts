import { getTemplate, photoShape, type Template } from "./templates";
import type { Align, Design } from "./types";

/** What can be moved on the page: "photo", "text" (name and contact), "contact" (when it has a column of its own) or a section's id. */
export type Part = string;
export const ALIGNS: Align[] = ["left", "center", "right"];
const STEP = 8;
const photoSide = (t: Template): Align => (["centered", "arch", "sidebar"].includes(t.header) || t.id === "summit" ? "center" : ["plain", "band"].includes(t.header) || t.id === "studio" ? "right" : "left");
const textSide = (t: Template): Align => (["centered", "arch"].includes(t.header) || t.id === "summit" ? "center" : "left");

/** Where the photo and the name stand: as the person put them, or as the template has them. */
export function headOf(d: Design) {
  const t = getTemplate(d.template), p = d.photoAt, x = d.textAt;
  return {
    placed: Boolean(p || x),
    photo: { x: p?.x ?? photoSide(t), y: p?.y ?? 0, below: Boolean(p?.below) },
    text: { x: x?.x ?? (p && t.header !== "sidebar" ? (p.x === "center" ? "center" : "left") : textSide(t)), y: x?.y ?? 0 },
  };
}
/** How far up and down there is room to go without leaving the header. */
function room(t: Template, part: Part): [number, number] {
  if (t.header === "sidebar") return [0, 160];
  if (t.header === "strip") return [-24, 24];
  return [t.header === "arch" && part === "text" ? 0 : -24, 160];
}
/** Stacked in the middle, the photo and the name trade places instead of sliding over each other. */
const stacked = (d: Design, photo: boolean) => photo && getTemplate(d.template).header !== "sidebar" && headOf(d).photo.x === "center";

export const alignOf = (d: Design, part: Part): Align => (part === "photo" ? headOf(d).photo.x : part === "text" ? headOf(d).text.x : d.align?.[part] ?? "left");
/** Atlas runs a square photo across its whole column, so there is no left or right. */
export const canAlign = (d: Design, part: Part) => !(part === "photo" && d.template === "atlas" && photoShape(d) === "square");
export function setAlign(d: Design, part: Part, x: Align): Partial<Design> {
  const h = headOf(d);
  if (part === "photo") return { photoAt: { x, y: x === "center" && getTemplate(d.template).header !== "sidebar" ? 0 : h.photo.y } };
  if (part === "text") return { textAt: { x, y: h.text.y } };
  return { align: { ...d.align, [part]: x } };
}
/** Moves the photo or the name up or down. Undefined when there is no room left. */
export function nudge(d: Design, part: "photo" | "text", by: number, photo: boolean): Partial<Design> | undefined {
  const h = headOf(d);
  if (stacked(d, photo)) {
    const below = (part === "photo") === by > 0;
    return below === h.photo.below ? undefined : { photoAt: { x: "center", y: 0, below } };
  }
  const [min, max] = room(getTemplate(d.template), part), y = Math.round(Math.min(max, Math.max(min, h[part].y + by)));
  if (y === h[part].y) return undefined;
  return part === "photo" ? { photoAt: { x: h.photo.x, y } } : { textAt: { x: h.text.x, y } };
}
export const stepBy = (dir: 1 | -1) => dir * STEP;
/** Where something lands after being dragged: sideways it snaps, up and down it follows the hand. */
export function dropAt(d: Design, part: "photo" | "text", x: Align, dy: number, photo: boolean): Partial<Design> {
  const next = { ...d, ...(canAlign(d, part) ? setAlign(d, part, x) : {}) };
  // A small sideways drag of a stacked photo should not swap it with the name.
  const y = stacked(next, photo) && Math.abs(dy) < 40 ? undefined : nudge(next, part, dy, photo);
  const { photoAt, textAt } = { ...next, ...y };
  return { photoAt, textAt };
}
export const isArranged = (d: Design) => Boolean(d.photoAt || d.textAt || Object.keys(d.align ?? {}).length);
export const RESET: Partial<Design> = { photoAt: undefined, textAt: undefined, align: undefined };
