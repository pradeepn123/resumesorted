import type { Job } from "../jobs";
import { safeUrl, splitSkills } from "../types";

const { ADZUNA_APP_ID: ID = "", ADZUNA_APP_KEY: KEY = "" } = process.env;
export const jobsReady = Boolean(ID && KEY);
export class JobsError extends Error { constructor(message: string, readonly status: number) { super(message); } }

/** Adzuna lists these cities under their older names only. */
const OLD: Record<string, string> = { gurugram: "Gurgaon", mysuru: "Mysore", belagavi: "Belgaum", hubballi: "Hubli", mangaluru: "Mangalore", prayagraj: "Allahabad", kalaburagi: "Gulbarga", ballari: "Bellary", shivamogga: "Shimoga", tumakuru: "Tumkur", vijayapura: "Bijapur" };
export const placeFor = (p: string) => OLD[p.trim().toLowerCase()] ?? p.trim();
/** Remote is a way of working, not a place, so the whole country is searched for it. */
const REMOTE = /^(remote|work from home|wfh|anywhere|india)$/i;

interface Raw { id?: string | number; title?: string; description?: string; created?: string; redirect_url?: string; contract_time?: string; salary_min?: number; salary_max?: number; salary_is_predicted?: string | number; company?: { display_name?: string }; location?: { display_name?: string } }
const clean = (s = "") => s.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;|&rsquo;/g, "’").replace(/&quot;/g, "\"").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const lakh = (n: number) => String(Math.round(n / 10_000) / 10);
/** Shown only when the employer gave it. Adzuna's own guesses are left out, and so are amounts too small to be for a year. */
export function payOf(r: Raw): string {
  const a = r.salary_min ?? 0, z = r.salary_max ?? a;
  if (String(r.salary_is_predicted) === "1" || a < 60_000 || z > 50_000_000) return "";
  return lakh(a) === lakh(z) || z < a ? `₹${lakh(a)} lakh a year` : `₹${lakh(a)} to ${lakh(z)} lakh a year`;
}
export function toJob(r: Raw): Job | null {
  const url = safeUrl(r.redirect_url ?? ""), title = clean(r.title);
  if (!url || !/(^|\.)adzuna\.[a-z.]+$/.test(new URL(url).hostname) || !title || !r.id) return null;
  return { id: String(r.id), title, company: clean(r.company?.display_name), place: clean(r.location?.display_name), posted: r.created ?? "", pay: payOf(r), text: clean(r.description).replace(/^(?:job )?description:? /i, "").slice(0, 600), url, full: r.contract_time === "full_time" };
}

// The same search by two people within half an hour uses one request. Our key has a limit.
const KEEP = 30 * 60_000, saved = new Map<string, { at: number; jobs: Job[]; more: boolean }>(), SIZE = 50;
async function ask(words: Record<string, string>, place: string, page: number) {
  const q = new URLSearchParams({ ...words, ...(place && !REMOTE.test(place) ? { where: placeFor(place) } : {}), results_per_page: String(SIZE), max_days_old: "30", sort_by: "relevance" }), key = `${page}?${q}`.toLowerCase(), hit = saved.get(key);
  if (hit && Date.now() - hit.at < KEEP) return hit;
  let res: Response;
  try { res = await fetch(`https://api.adzuna.com/v1/api/jobs/in/search/${page}?${new URLSearchParams({ app_id: ID, app_key: KEY })}&${q}`, { signal: AbortSignal.timeout(12_000), cache: "no-store" }); } catch { throw new JobsError("The job list did not answer. Try again in a moment.", 504); }
  if (!res.ok) { console.error("Adzuna refused a search:", res.status); throw new JobsError(res.status === 429 ? "Many people are searching right now. Try again in a few minutes." : "The job list is not working right now. Try again later.", res.status === 429 ? 429 : 502); }
  const raw = ((await res.json().catch(() => ({}))) as { results?: Raw[] }).results ?? [], seen = new Set<string>();
  const jobs = raw.map(toJob).filter((j): j is Job => { if (!j) return false; const same = `${j.title}|${j.company}|${j.place}`.toLowerCase(); return !seen.has(same) && Boolean(seen.add(same)); });
  const out = { at: Date.now(), jobs, more: raw.length === SIZE };
  if (saved.size >= 300) saved.delete(saved.keys().next().value!);
  saved.set(key, out); return out;
}

/** Long or rare titles find very little, so a short list is topped up with similar jobs. `wider` tells the page to say so. */
export async function findJobs(title: string, skills: string, place: string, page: number): Promise<{ jobs: Job[]; more: boolean; wider: boolean }> {
  const words = title.split(/\s+/).filter(Boolean), list = splitSkills(skills).slice(0, 8), any = list.flatMap((s) => s.split(/\s+/)).filter((w) => w.length > 2);
  if (!words.length) return { ...(await ask({ what_or: any.join(" ") || list.join(" ") }, place, page)), wider: false };
  const first = await ask({ what: words.join(" ") }, place, page), jobs = [...first.jobs], ENOUGH = 8;
  if (page > 1 || jobs.length >= ENOUGH) return { ...first, wider: false };
  // First the end of the title ("sales manager"), then its last word together with any of the other words or skills.
  const tries: Record<string, string>[] = [], rest = [...words.slice(0, -1), ...any].join(" ");
  if (words.length > 2) tries.push({ what: words.slice(-2).join(" ") });
  if (rest) tries.push(words.length > 1 ? { what: words.at(-1)!, what_or: rest } : { what_or: rest });
  for (const t of tries) { if (jobs.length >= ENOUGH) break; for (const j of (await ask(t, place, 1)).jobs) if (!jobs.some((o) => o.id === j.id)) jobs.push(j); }
  return { jobs, more: false, wider: jobs.length > first.jobs.length };
}

const asked = new Map<string, number[]>();
/** Stops one visitor from using up everyone's searches. */
export function tooMany(who: string, now = Date.now()) {
  const recent = (asked.get(who) ?? []).filter((t) => now - t < 600_000);
  if (recent.length >= 30) return true;
  if (asked.size > 5000) asked.clear();
  asked.set(who, [...recent, now]); return false;
}
