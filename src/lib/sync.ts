"use client";
import { create } from "zustand";
import { authClient } from "./auth-client";
import { planSync } from "./sync-plan";
import { useResumes } from "./store";
import type { Resume } from "./types";

export const useSync = create<{ state: "guest" | "saving" | "saved" | "error"; message: string }>(() => ({ state: "guest", message: "" }));
const set = useSync.setState;
let user: string | null = null, timer: ReturnType<typeof setTimeout> | undefined, chain: Promise<unknown> = Promise.resolve();
const inOrder = <T,>(fn: () => Promise<T>) => { const p = chain.then(fn, fn); chain = p.catch(() => {}); return p; };

async function call(path: string, init?: RequestInit) {
  const res = await fetch(`/api/resumes${path}`, init);
  if (res.ok) return res.json();
  // Logged out from elsewhere: look at the login again, so the page can say so.
  if (res.status === 401) authClient.$store.notify("$sessionSignal");
  const { error } = await res.json().catch(() => ({ error: "" }));
  throw new Error(res.status === 401 ? "You are logged out. Log in again to save to your account." : error || "Changes are not saved to your account yet.");
}
const mark = (id: string, at?: number) => useResumes.setState((s) => { const synced = { ...s.synced }; if (at === undefined) delete synced[id]; else synced[id] = at; return { synced }; });
const put = async (r: Resume) => { await call(`/${r.id}`, { method: "PUT", body: JSON.stringify(r), headers: { "content-type": "application/json" } }); mark(r.id, r.updatedAt); };
const del = async (id: string) => { await call(`/${id}`, { method: "DELETE" }); mark(id); };

export const dirty = () => { const { resumes, synced } = useResumes.getState(); return Object.values(resumes).some((r) => synced[r.id] !== r.updatedAt) || Object.keys(synced).some((id) => !resumes[id]); };

async function guarded(fn: () => Promise<void>) {
  set({ state: "saving", message: "" });
  try { await fn(); set({ state: "saved", message: "" }); return true; }
  catch (e) {
    set({ state: "error", message: e instanceof TypeError ? "You are offline. Changes are safe in this browser and will be saved when you reconnect." : (e as Error).message });
    clearTimeout(timer); timer = setTimeout(() => void push(), 15000);
    return false;
  }
}
export const push = () => inOrder(async () => {
  if (!user || !dirty()) return true;
  return guarded(async () => {
    const { resumes, synced } = useResumes.getState();
    for (const r of Object.values(resumes)) if (synced[r.id] !== r.updatedAt) await put(r);
    for (const id of Object.keys(synced)) if (!resumes[id]) await del(id);
  });
});
export const pull = () => inOrder(async () => {
  if (!user) return true;
  return guarded(async () => {
    const list = ((await call("")) as { resumes: Resume[] }).resumes;
    const server = Object.fromEntries(list.map((r) => [r.id, r]));
    const st = useResumes.getState(), p = planSync(st.resumes, server, st.synced);
    const resumes = { ...st.resumes }, synced = { ...st.synced };
    for (const id of p.take) resumes[id] = server[id];
    for (const id of p.drop) { delete resumes[id]; delete synced[id]; }
    for (const id of Object.keys(server)) if (resumes[id]?.updatedAt === server[id].updatedAt) synced[id] = server[id].updatedAt;
    useResumes.setState({ resumes, synced });
    for (const id of p.put) await put(useResumes.getState().resumes[id]);
    for (const id of p.del) await del(id);
  });
});
export async function connect(id: string | null) {
  if (id === user) return;
  user = id;
  if (!id) { set({ state: "guest", message: "" }); return; }
  const { owner } = useResumes.getState();
  // Someone else's copies on a shared computer never join this account.
  if (owner && owner !== id) useResumes.setState({ resumes: {}, synced: {}, history: {} });
  useResumes.setState({ owner: id });
  await pull();
}
export function watch() {
  const unsub = useResumes.subscribe((s, old) => { if (user && s.resumes !== old.resumes) { clearTimeout(timer); timer = setTimeout(() => void push(), 900); } });
  const focus = () => { if (document.visibilityState === "visible") void pull(); else void push(); };
  document.addEventListener("visibilitychange", focus); window.addEventListener("online", focus);
  return () => { unsub(); document.removeEventListener("visibilitychange", focus); window.removeEventListener("online", focus); };
}
/** Leaves nothing behind on this computer. */
export function forget() { user = null; clearTimeout(timer); useResumes.setState({ resumes: {}, synced: {}, history: {}, owner: null }); set({ state: "guest", message: "" }); }
