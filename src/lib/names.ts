import { SAMPLE_DATA } from "./sample";

/** Lower case, without accents, dots or extra spaces. Marks that are part of other scripts, such as Hindi vowel signs, stay. */
const words = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
/** How many letters were changed, added, dropped or swapped with a neighbour. */
function typos(a: string, b: string) {
  const x = [...a], y = [...b], d = x.map(() => [] as number[]); d.push([]);
  for (let i = 0; i <= x.length; i++) for (let j = 0; j <= y.length; j++) {
    d[i][j] = !i || !j ? i + j : Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[x.length][y.length];
}
/** Whether a new name can still be the person whose name was fixed: small spelling fixes, another order, or words added or left out. */
export function sameName(fixed: string, now: string) {
  const a = words(fixed), b = words(now), has = (all: string[], some: string[]) => some.every((w) => all.includes(w));
  if (!a.length) return true;
  if (!b.length) return false;
  if (has(b, a) || (b.length > 1 && has(a, b))) return true;
  const size = a.join("").length, allow = size >= 10 ? 2 : size >= 3 ? 1 : 0;
  return typos(a.join(" "), b.join(" ")) <= allow || typos([...a].sort().join(" "), [...b].sort().join(" ")) <= allow;
}
const EXAMPLES = new Set(Object.values(SAMPLE_DATA).map((d) => words(d.basics.name).join(" ")));
/** An empty or example name is not fixed, so trying a download does not leave anyone with it. */
export const isRealName = (s: string) => { const w = words(s).join(" "); return Boolean(w) && !EXAMPLES.has(w); };
