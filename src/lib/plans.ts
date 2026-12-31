/** Prices in rupees. Change them here; the pricing page, checkout and server all read this file. */
export const PLANS = {
  single: { name: "1 template", price: 29, days: 7, templates: 1, ai: 10, note: "Choose any template and download your resume in it as PDF and Word, as often as you like, for 1 week. Your first download fixes the template. The matching cover letter is included. Adds 10 AI requests." },
  pass: { name: "5 templates", price: 119, days: 30, templates: 5, ai: 40, note: "Download in 5 templates as PDF and Word for 30 days: one resume in 5 templates, or 5 resumes in one each. Downloading one again is free in that time. Matching cover letters are included. Adds 40 AI requests." },
} as const;
export type PlanId = keyof typeof PLANS;
/** How long a plan lasts, in words. */
export const lasts = (id: PlanId) => { const d = PLANS[id].days; return d % 7 ? `${d} days` : d === 7 ? "1 week" : `${d / 7} weeks`; };
export const isPlan = (v: unknown): v is PlanId => typeof v === "string" && Object.hasOwn(PLANS, v);
export interface Paid { orderId: string; plan: string; resumeId: string | null; paidAt: number }
export interface Taken { orderId: string; resumeId: string; template: string }
/** One resume in one template takes one place in a plan. Downloading it again, or editing it, takes nothing.
 *  `templates`: the ones this resume can be downloaded in, and until when. `from`: the payment that pays for one more, if any is left.
 *  `ended`: it was paid for by itself and that time is over. `covered`: every resume with a plan, and until when. `orders`: the payments behind this resume. */
export interface Access { templates: Record<string, number>; from: string | null; ended: boolean; covered: Record<string, number>; orders: string[]; pass: { left: number; until: number } | null }
export const mayDownload = (a: Pick<Access, "templates" | "from">, template: string) => Object.hasOwn(a.templates, template) || a.from !== null;
export function accessTo(paid: Paid[], taken: Taken[], resumeId: string, now: number): Access {
  const ends = (p: Paid) => (isPlan(p.plan) ? p.paidAt + PLANS[p.plan].days * 86_400_000 : 0);
  // The plan that ends first is used up first.
  const live = paid.filter((p) => now < ends(p)).sort((a, b) => ends(a) - ends(b)), passes = live.filter((p) => p.plan === "pass"), singles = live.filter((p) => p.plan === "single" && p.resumeId);
  const uses = (p: Paid) => taken.filter((t) => t.orderId === p.orderId), left = (p: Paid) => (isPlan(p.plan) ? Math.max(0, PLANS[p.plan].templates - uses(p).length) : 0);
  const covers = new Map<string, number>(), templates = new Map<string, number>(), orders = new Set<string>();
  const later = (m: Map<string, number>, k: string, p: Paid) => m.set(k, Math.max(m.get(k) ?? 0, ends(p)));
  for (const p of live) for (const t of uses(p)) { later(covers, t.resumeId, p); if (t.resumeId === resumeId) { later(templates, t.template, p); orders.add(p.orderId); } }
  for (const p of singles) later(covers, p.resumeId!, p);
  const from = (singles.find((p) => p.resumeId === resumeId && left(p) > 0) ?? passes.find((p) => left(p) > 0))?.orderId ?? null;
  if (from) orders.add(from);
  return {
    templates: Object.fromEntries(templates), from, orders: [...orders], covered: Object.fromEntries(covers),
    ended: !templates.size && !from && paid.some((p) => p.plan === "single" && p.resumeId === resumeId),
    pass: passes.length ? { left: passes.reduce((n, p) => n + left(p), 0), until: Math.max(...passes.map(ends)) } : null,
  };
}
