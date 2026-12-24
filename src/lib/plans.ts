/** Prices in rupees. Change them here; the pricing page, checkout and server all read this file. */
export const PLANS = {
  single: { name: "One resume", price: 29, days: null, resumes: 1, ai: 10, note: "Download this resume as PDF and Word, as often as you like, including after edits. Adds 10 AI requests." },
  pass: { name: "All my resumes", price: 99, days: 90, resumes: 20, ai: 40, note: "Make as many as you like and download up to 20 different resumes in 90 days. Editing and downloading one again is free in that time. Adds 40 AI requests." },
} as const;
export type PlanId = keyof typeof PLANS;
export const isPlan = (v: unknown): v is PlanId => typeof v === "string" && Object.hasOwn(PLANS, v);
export interface Paid { orderId: string; plan: string; resumeId: string | null; paidAt: number }
export interface Taken { orderId: string; resumeId: string }
/** `unlocked`: may be downloaded. `open`: already counted, so downloading again uses nothing. */
export interface Access { unlocked: boolean; open: boolean; from: string | null; pass: { left: number; until: number } | null }
export function accessTo(paid: Paid[], taken: Taken[], resumeId: string, now: number): Access {
  const ends = (p: Paid) => p.paidAt + PLANS.pass.days * 86_400_000;
  const passes = paid.filter((p) => p.plan === "pass" && now < ends(p)).sort((a, b) => a.paidAt - b.paidAt);
  const left = (p: Paid) => Math.max(0, PLANS.pass.resumes - taken.filter((t) => t.orderId === p.orderId).length);
  const open = paid.some((p) => p.plan === "single" && p.resumeId === resumeId) || passes.some((p) => taken.some((t) => t.orderId === p.orderId && t.resumeId === resumeId));
  // The pass that ends first is used up first.
  const from = open ? null : passes.find((p) => left(p) > 0)?.orderId ?? null;
  return { unlocked: open || from !== null, open, from, pass: passes.length ? { left: passes.reduce((n, p) => n + left(p), 0), until: Math.max(...passes.map(ends)) } : null };
}
