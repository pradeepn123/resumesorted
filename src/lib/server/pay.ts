import { createHmac, timingSafeEqual } from "node:crypto";
import type { Kysely } from "kysely";
import { accessTo, type PlanId } from "../plans";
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
  await db.insertInto("payment").values({ orderId, userId, plan, resumeId: plan === "single" ? resumeId : null, amount, points: used, paymentId: null, createdAt: String(Date.now()), paidAt: null }).execute();
  return { orderId, amount, key: KEY, practice };
}
/** Safe to call twice: the page and Razorpay's own message both report the same payment. */
export const markPaid = (orderId: string, paymentId: string) =>
  db.updateTable("payment").set({ paymentId, paidAt: String(Date.now()) }).where("orderId", "=", orderId).where("paidAt", "is", null).execute();
export const ownsOrder = async (userId: string, orderId: string) =>
  Boolean(await db.selectFrom("payment").select("orderId").where("orderId", "=", orderId).where("userId", "=", userId).executeTakeFirst());
async function read(at: Kysely<DB>, userId: string, resumeId: string) {
  const paid = await at.selectFrom("payment").select(["orderId", "plan", "resumeId", "paidAt"]).where("userId", "=", userId).where("paidAt", "is not", null).execute();
  const taken = paid.length ? await at.selectFrom("download").select(["orderId", "resumeId"]).where("orderId", "in", paid.map((p) => p.orderId)).execute() : [];
  return accessTo(paid.map((p) => ({ ...p, paidAt: Number(p.paidAt) })), taken, resumeId, Date.now());
}
export const access = (userId: string, resumeId: string) => read(db, userId, resumeId);
/** Call before handing over a file. A pass counts each resume once. False when it is not paid for. */
export const take = (userId: string, resumeId: string) => db.transaction().execute(async (t) => {
  // Two downloads at the same moment wait for each other here, so neither can slip past the limit.
  await t.selectFrom("payment").select("orderId").where("userId", "=", userId).where("paidAt", "is not", null).orderBy("orderId").forUpdate().execute();
  const a = await read(t, userId, resumeId);
  if (a.from) await t.insertInto("download").values({ orderId: a.from, resumeId, createdAt: String(Date.now()) }).onConflict((c) => c.doNothing()).execute();
  return a.unlocked;
});
