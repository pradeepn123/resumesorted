import { PLANS, type PlanId } from "./plans";
/** One point takes 1% off one payment. Change the numbers here; the pages, checkout and server all read this file. */
export const REWARDS = { perFriend: 2, welcome: 2, maxOff: 20 } as const;
export const COOKIE = "resumesorted-invite";
export const isCode = (v: unknown): v is string => typeof v === "string" && /^[a-z2-9]{8}$/.test(v);
export const inviteLink = (origin: string, code: string) => `${origin}/?ref=${code}`;
/** What a plan costs in paise with these points, and how many of them it uses. */
export function priceWith(plan: PlanId, points: number) {
  const used = Math.min(REWARDS.maxOff, Math.max(0, Math.floor(points)));
  return { used, paise: PLANS[plan].price * (100 - used) };
}
export const rupees = (paise: number) => `₹${paise % 100 ? (paise / 100).toFixed(2) : paise / 100}`;
export interface Wallet { code: string; points: number; friends: number; waiting: number; earned: number; spent: number }
