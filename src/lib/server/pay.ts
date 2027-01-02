import { createHmac, timingSafeEqual } from "node:crypto";
import type { Kysely } from "kysely";
import { isRealName, sameName } from "../names";
import { accessTo, mayDownload, type PlanId } from "../plans";
import { getTemplate, TEMPLATES } from "../templates";
import { priceWith } from "../rewards";
import { db, type DB } from "./db";
import { points } from "./rewards";

const { RAZORPAY_KEY_ID: KEY = "", RAZORPAY_KEY_SECRET: SECRET = "", RAZORPAY_WEBHOOK_SECRET: HOOK = "", NODE_ENV } = process.env;
export const payReady = Boolean(KEY && SECRET);
/** Lets you try the whole flow on your own computer. Never available on a live site. */
export const practice = !payReady && NODE_ENV !== "production";

export function signed(body: string, signature: string, secret: string) {
  const want = Buffer.from(createHmac("sha256", secret).update(body).digest("hex")), got = Buffer.from(signature);
  return Boolean(secret) && want.length === got.length && timingSafeEqual(want, got);
}
export const checkoutSigned = (orderId: string, paymentId: string, sig: string) => signed(`${orderId}|${paymentId}`, sig, SECRET);
export const hookSigned = (raw: string, sig: string) => signed(raw, sig, HOOK);

export async function createOrder(userId: string, plan: PlanId, resumeId: string, usePoints: boolean) {
  const { used, paise: amount } = priceWith(plan, usePoints ? (await points(userId)).points : 0);
  let orderId = `practice_${crypto.randomUUID()}`;
  if (payReady) {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST", signal: AbortSignal.timeout(15000),
      headers: { "content-type": "application/json", authorization: `Basic ${Buffer.from(`${KEY}:${SECRET}`).toString("base64")}` },
      body: JSON.stringify({ amount, currency: "INR", payment_capture: 1, notes: { plan } }),
    });
    if (!res.ok) { console.error("Razorpay refused an order:", res.status); throw new Error("order"); }
    orderId = ((await res.json()) as { id: string }).id;
  }
  await db.insertInto("payment").values({ orderId, userId, plan, resumeId: plan === "single" ? resumeId : null, amount, points: used, test: practice || KEY.startsWith("rzp_test"), paymentId: null, createdAt: String(Date.now()), paidAt: null }).execute();
  return { orderId, amount, key: KEY, practice };
}
/** Safe to call twice: the page and Razorpay's own message both report the same payment. */
export const markPaid = (orderId: string, paymentId: string) =>
  db.updateTable("payment").set({ paymentId, paidAt: String(Date.now()) }).where("orderId", "=", orderId).where("paidAt", "is", null).execute();
/** Asks Razorpay whether an order was paid. Gives the payment number, or null if no money was taken. */
export async function paidAtRazorpay(orderId: string): Promise<string | null> {
  const res = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}/payments`, { signal: AbortSignal.timeout(15000), headers: { authorization: `Basic ${Buffer.from(`${KEY}:${SECRET}`).toString("base64")}` } });
  if (!res.ok) { console.error("Razorpay did not answer about an order:", res.status); throw new Error("razorpay"); }
  const { items } = (await res.json()) as { items?: { id: string; status: string; order_id: string }[] };
  return items?.find((p) => p.status === "captured" && p.order_id === orderId)?.id ?? null;
}
export const ownsOrder = async (userId: string, orderId: string) =>
  Boolean(await db.selectFrom("payment").select("orderId").where("orderId", "=", orderId).where("userId", "=", userId).executeTakeFirst());
async function read(at: Kysely<DB>, userId: string, resumeId: string) {
  const paid = await at.selectFrom("payment").select(["orderId", "plan", "resumeId", "paidAt"]).where("userId", "=", userId).where("paidAt", "is not", null).execute();
  const taken = paid.length ? await at.selectFrom("template_use").select(["orderId", "resumeId", "template"]).where("orderId", "in", paid.map((p) => p.orderId)).execute() : [];
  const a = accessTo(paid.map((p) => ({ ...p, paidAt: Number(p.paidAt) })), taken, resumeId, Date.now());
  const fixed = a.orders.length ? await at.selectFrom("fixed_name").select("name").where("userId", "=", userId).where("resumeId", "=", resumeId).where("orderId", "in", a.orders).executeTakeFirst() : undefined;
  return { ...a, name: fixed?.name ?? null };
}
export const access = (userId: string, resumeId: string) => read(db, userId, resumeId);
/** Call before handing over a file. Each template counts once, and the first download fixes whose resume it is. */
export const take = (userId: string, resumeId: string, template: string, name: string): Promise<"ok" | "unpaid" | "template" | "name"> => db.transaction().execute(async (t) => {
  // Two downloads at the same moment wait for each other here, so neither can slip past the limit.
  await t.selectFrom("payment").select("orderId").where("userId", "=", userId).where("paidAt", "is not", null).orderBy("orderId").forUpdate().execute();
  const a = await read(t, userId, resumeId);
  if (!mayDownload(a, template)) return Object.keys(a.templates).length ? "template" : "unpaid";
  if (a.name !== null && !sameName(a.name, name)) return "name";
  if (!Object.hasOwn(a.templates, template)) await t.insertInto("template_use").values({ orderId: a.from!, resumeId, template, createdAt: String(Date.now()) }).onConflict((c) => c.doNothing()).execute();
  if (a.name === null && isRealName(name)) await t.insertInto("fixed_name").values({ orderId: a.orders[0], resumeId, userId, name: name.trim() }).onConflict((c) => c.doNothing()).execute();
  return "ok";
});
export const isTemplate = (v: unknown): v is string => TEMPLATES.some((t) => t.id === v);
/** What to answer when a download is refused. */
export async function refusal(got: "unpaid" | "template" | "name", userId: string, resumeId: string): Promise<[string, number]> {
  if (got === "name") return [WRONG_NAME, 409];
  if (got === "unpaid") return ["Pay for this resume to download it.", 402];
  const names = Object.keys((await access(userId, resumeId)).templates).map((t) => getTemplate(t).name).join(", ");
  return [`Your plan covers this resume in ${names}. Change the template back, or choose a plan for this one.`, 402];
}
const WRONG_NAME = "This resume was first downloaded under another name. Change the name back to download it.";
