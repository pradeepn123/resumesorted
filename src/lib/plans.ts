/** Prices in rupees. Change them here; the pricing page, checkout and server all read this file. */
export const PLANS = {
  single: { name: "One resume", price: 99, days: 7, resumes: 1, ai: 10, note: "Edit this resume and download it as PDF and Word, as often as you like, for 1 week. Your other resumes are locked in that time. Adds 10 AI requests." },
  pass: { name: "All my resumes", price: 240, days: 30, resumes: 5, ai: 40, note: "Make and edit as many resumes as you like, and download any 5 of them as PDF and Word for 30 days. Downloading one again is free in that time. Adds 40 AI requests." },
} as const;
export type PlanId = keyof typeof PLANS;
/** How long a plan lasts, in words. */
export const lasts = (id: PlanId) => { const d = PLANS[id].days; return d % 7 ? `${d} days` : d === 7 ? "1 week" : `${d / 7} weeks`; };
export const isPlan = (v: unknown): v is PlanId => typeof v === "string" && Object.hasOwn(PLANS, v);
export interface Paid { orderId: string; plan: string; resumeId: string | null; paidAt: number }
export interface Taken { orderId: string; resumeId: string }
/** `unlocked`: may be downloaded. `open`: already counted, so downloading again uses nothing, up to `until`. `ended`: it was paid for by itself and that time is over.
 *  `covered`: every resume that is open now, and until when. `locked`: a one-resume plan is running for another resume, so this one cannot be edited or downloaded. */
export interface Access { unlocked: boolean; open: boolean; until: number | null; ended: boolean; locked: boolean; covered: Record<string, number>; from: string | null; pass: { left: number; until: number } | null }
export function accessTo(paid: Paid[], taken: Taken[], resumeId: string, now: number): Access {
  const ends = (p: Paid) => (isPlan(p.plan) ? p.paidAt + PLANS[p.plan].days * 86_400_000 : 0);
  const live = paid.filter((p) => now < ends(p)), passes = live.filter((p) => p.plan === "pass").sort((a, b) => a.paidAt - b.paidAt);
  const left = (p: Paid) => Math.max(0, PLANS.pass.resumes - taken.filter((t) => t.orderId === p.orderId).length);
  const covers = new Map<string, number>(), cover = (id: string, p: Paid) => covers.set(id, Math.max(covers.get(id) ?? 0, ends(p)));
  for (const p of live) if (p.plan === "single" && p.resumeId) cover(p.resumeId, p);
  for (const p of passes) for (const t of taken) if (t.orderId === p.orderId) cover(t.resumeId, p);
  const open = covers.has(resumeId);
  // The pass that ends first is used up first.
  const from = open ? null : passes.find((p) => left(p) > 0)?.orderId ?? null, unlocked = open || from !== null;
  return {
    unlocked, open, until: covers.get(resumeId) ?? null, from, covered: Object.fromEntries(covers), locked: isLocked(resumeId, Object.fromEntries(covers), passes.length > 0),
    ended: !unlocked && paid.some((p) => p.plan === "single" && p.resumeId === resumeId),
    pass: passes.length ? { left: passes.reduce((n, p) => n + left(p), 0), until: Math.max(...passes.map(ends)) } : null,
  };
}
/** With a pass every resume can be edited. With only the one-resume plan, just the resumes it was bought for. */
export const isLocked = (id: string, covered: Record<string, number>, pass: boolean) => !pass && Object.keys(covered).length > 0 && !Object.hasOwn(covered, id);
