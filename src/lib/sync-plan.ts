import type { Resume } from "./types";
type Map_ = Record<string, Resume>;
export interface Plan { put: string[]; take: string[]; drop: string[]; del: string[] }
/** Compare this browser with the account. `synced` holds the version of each resume both sides last agreed on. */
export function planSync(local: Map_, server: Map_, synced: Record<string, number>): Plan {
  const p: Plan = { put: [], take: [], drop: [], del: [] };
  for (const id of new Set([...Object.keys(local), ...Object.keys(server)])) {
    const l = local[id], s = server[id], known = synced[id];
    if (l && s) { if (l.updatedAt > s.updatedAt) p.put.push(id); else if (l.updatedAt < s.updatedAt) p.take.push(id); }
    // Deleted on another device, unless it was edited here since.
    else if (l) (known !== undefined && l.updatedAt <= known ? p.drop : p.put).push(id);
    else if (s) (known !== undefined && s.updatedAt <= known ? p.del : p.take).push(id);
  }
  return p;
}
