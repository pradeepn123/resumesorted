import { SIDE_TYPES } from "./templates";
import { splitLines, type Basics, type Item, type ResumeData } from "./types";

/** One piece of text on the page. `line` counts the filled lines of a longer text. */
export type Spot =
  | { at: "basics"; key: keyof Basics }
  | { at: "section"; id: string }
  | { at: "item"; section: string; id: string; key: keyof Omit<Item, "id">; line?: number };

/** Puts text typed on the page back where it came from. An emptied line is removed. */
export function write(d: ResumeData, s: Spot, value: string): ResumeData {
  if (s.at === "basics") return { ...d, basics: { ...d.basics, [s.key]: value } };
  if (s.at === "section") return value ? { ...d, sections: d.sections.map((x) => (x.id === s.id ? { ...x, title: value } : x)) } : d;
  const put = (old: string) => {
    if (s.line === undefined) return value;
    let n = -1;
    return old.split("\n").flatMap((l) => (splitLines(l).length && ++n === s.line ? (value ? [value] : []) : [l])).join("\n");
  };
  return { ...d, sections: d.sections.map((x) => (x.id !== s.section ? x : { ...x, items: x.items.map((i) => (i.id === s.id ? { ...i, [s.key]: put(i[s.key]) } : i)) })) };
}

/** Puts a section in front of another, or last when there is none. */
export function moveBefore(d: ResumeData, id: string, before: string | null): ResumeData {
  const moved = d.sections.find((s) => s.id === id), rest = d.sections.filter((s) => s.id !== id), at = before ? rest.findIndex((s) => s.id === before) : rest.length;
  if (!moved || at < 0) return d;
  return { ...d, sections: [...rest.slice(0, at), moved, ...rest.slice(at)] };
}

/** Swaps a section with the next one that shows in the same column. Undefined when there is none. */
export function shift(d: ResumeData, id: string, by: 1 | -1, twoColumns: boolean): ResumeData | undefined {
  const from = d.sections.findIndex((s) => s.id === id), side = (n: number) => twoColumns && SIDE_TYPES.includes(d.sections[n].type);
  if (from < 0) return undefined;
  for (let to = from + by; to >= 0 && to < d.sections.length; to += by) {
    if (!d.sections[to].visible || side(to) !== side(from)) continue;
    const sections = [...d.sections], [moved] = sections.splice(from, 1);
    sections.splice(to, 0, moved);
    return { ...d, sections };
  }
}
