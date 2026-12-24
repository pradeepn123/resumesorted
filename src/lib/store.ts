"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { designFor } from "./templates";
import { blankResume } from "./sample";
import { normalise, uid, type Design, type Resume, type ResumeData } from "./types";

type Snap = Pick<Resume, "data" | "design">;
interface History { past: Snap[]; future: Snap[]; at: number; kind?: "data" | "design" }
const snap = (r: Resume): Snap => ({ data: r.data, design: r.design });
/** Changes of one kind in quick succession, such as typing or dragging a slider, are one undo step. `own` keeps a finished change apart from its neighbours. */
const step = (h: History | undefined, r: Resume, kind: "data" | "design", own = false): History => {
  const now = Date.now(), past = h?.past ?? [];
  return { past: !own && h && h.kind === kind && now - h.at < 700 && past.length ? past : [...past, snap(r)].slice(-60), future: [], at: own ? 0 : now, kind };
};
interface State {
  resumes: Record<string, Resume>;
  /** Undo history for the open resume only; not saved. */
  history: Record<string, History>;
  /** The account these resumes belong to, and the version of each it last saved. */
  owner: string | null;
  synced: Record<string, number>;
  create: (p?: { data?: ResumeData; template?: string; design?: Design; name?: string }) => string;
  edit: (id: string, fn: (d: ResumeData) => ResumeData, own?: boolean) => void;
  setDesign: (id: string, d: Partial<Design>) => void;
  rename: (id: string, name: string) => void;
  duplicate: (id: string) => void;
  remove: (id: string) => void;
  restore: (r: Resume) => void;
  undo: (id: string) => void;
  redo: (id: string) => void;
}
/** Set when the browser refuses to save, usually because storage is full. */
export const useSaveError = create<{ failed: boolean }>(() => ({ failed: false }));
export const SAVED = "resumesorted-resumes";
/** Resumes saved under the site's first name. Keep this, or people who started then lose their work. */
const OLD = "patra-resumes";
function moveOld(k: string) {
  const v = localStorage.getItem(OLD);
  if (v === null) return null;
  // Removed first, because a full browser has no room for two copies.
  localStorage.removeItem(OLD);
  try { localStorage.setItem(k, v); } catch { localStorage.setItem(OLD, v); }
  return v;
}
const storage = createJSONStorage<Pick<State, "resumes" | "owner" | "synced">>(() => ({
  getItem: (k) => localStorage.getItem(k) ?? moveOld(k),
  removeItem: (k) => localStorage.removeItem(k),
  setItem: (k, v) => {
    try { localStorage.setItem(k, v); if (useSaveError.getState().failed) useSaveError.setState({ failed: false }); }
    catch { useSaveError.setState({ failed: true }); }
  },
}));
const touch = (r: Resume, p: Partial<Resume>): Resume => ({ ...r, ...p, updatedAt: Date.now() });

export const useResumes = create<State>()(
  persist(
    (set) => ({
      resumes: {},
      history: {},
      owner: null,
      synced: {},
      create: (p = {}) => {
        const id = uid();
        const data = p.data ?? blankResume();
        const resume: Resume = {
          id, data, updatedAt: Date.now(),
          name: p.name || (data.basics.name ? `${data.basics.name} resume` : "Untitled resume"),
          design: p.design ?? designFor(p.template ?? "dispatch"),
        };
        set((s) => ({ resumes: { ...s.resumes, [id]: resume } }));
        return id;
      },
      edit: (id, fn, own) => set((s) => {
        const r = s.resumes[id];
        if (!r) return s;
        return { resumes: { ...s.resumes, [id]: touch(r, { data: fn(r.data) }) }, history: { ...s.history, [id]: step(s.history[id], r, "data", own) } };
      }),
      setDesign: (id, d) => set((s) => {
        const r = s.resumes[id];
        return r ? { resumes: { ...s.resumes, [id]: touch(r, { design: { ...r.design, ...d } }) }, history: { ...s.history, [id]: step(s.history[id], r, "design") } } : s;
      }),
      rename: (id, name) => set((s) => s.resumes[id] ? { resumes: { ...s.resumes, [id]: touch(s.resumes[id], { name }) } } : s),
      duplicate: (id) => set((s) => {
        const r = s.resumes[id];
        if (!r) return s;
        const n = uid();
        return { resumes: { ...s.resumes, [n]: { ...structuredClone(r), id: n, name: `${r.name} (copy)`, updatedAt: Date.now() } } };
      }),
      remove: (id) => set((s) => { const next = { ...s.resumes }; delete next[id]; return { resumes: next }; }),
      restore: (r) => set((s) => ({ resumes: { ...s.resumes, [r.id]: r } })),
      undo: (id) => set((s) => {
        const h = s.history[id], r = s.resumes[id];
        if (!r || !h?.past.length) return s;
        return { resumes: { ...s.resumes, [id]: touch(r, h.past[h.past.length - 1]) }, history: { ...s.history, [id]: { past: h.past.slice(0, -1), future: [snap(r), ...h.future], at: 0 } } };
      }),
      redo: (id) => set((s) => {
        const h = s.history[id], r = s.resumes[id];
        if (!r || !h?.future.length) return s;
        return { resumes: { ...s.resumes, [id]: touch(r, h.future[0]) }, history: { ...s.history, [id]: { past: [...h.past, snap(r)], future: h.future.slice(1), at: 0 } } };
      }),
    }),
    { name: SAVED, version: 2, storage, partialize: (s) => ({ resumes: s.resumes, owner: s.owner, synced: s.synced }),
      migrate: (old) => { const o = old as Pick<State, "resumes">; return { owner: null, synced: {}, resumes: Object.fromEntries(Object.entries(o.resumes ?? {}).map(([k, r]) => [k, { ...r, data: normalise(r.data) }])) }; } },
  ),
);

export { SAMPLES } from "./sample";
