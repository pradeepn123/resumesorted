import { sql } from "kysely";
import { z } from "zod";
import { GIFT, isAdminEmail } from "../admin";
import { isPlan, PLANS } from "../plans";
import { getTemplate } from "../templates";
import { allowance } from "./ai";
import { auth, dbReady } from "./auth";
import { db } from "./db";
import { markPaid, paidAtRazorpay, payReady } from "./pay";
import { points } from "./rewards";

/** "google": the right person, but logged in with a password. Everyone else gets "no" and should be told nothing. */
export async function adminFrom(headers: Headers): Promise<{ is: "yes"; email: string } | { is: "google" | "no" }> {
  await dbReady();
  const s = await auth.api.getSession({ headers });
  // An unconfirmed email could have been typed by anyone.
  if (!s || !s.user.emailVerified || !isAdminEmail(s.user.email)) return { is: "no" };
  const google = await db.selectFrom("admin_login").select("sessionId").where("sessionId", "=", s.session.id).executeTakeFirst();
  return google ? { is: "yes", email: s.user.email } : { is: "google" };
}

const DAY = 86_400_000, SIZE = 25;
const num = (v: unknown) => Number(v ?? 0);
const ends = (p: { plan: string; paidAt: string | null }) => (p.paidAt && isPlan(p.plan) ? Number(p.paidAt) + PLANS[p.plan].days * DAY : 0);
const planName = (plan: string) => (isPlan(plan) ? PLANS[plan].name : plan);
const pageOf = (v: number) => (Number.isInteger(v) && v > 0 && v < 100_000 ? v : 1);

const log = () => db.selectFrom("admin_log").leftJoin("user", "user.id", "admin_log.userId").select(["admin_log.id", "admin_log.admin", "admin_log.userId", "admin_log.what", "admin_log.why", "admin_log.createdAt", "user.email"]).orderBy("admin_log.createdAt", "desc");

export async function overview(now = Date.now()) {
  const week = new Date(now - 7 * DAY), weekMs = String(now - 7 * DAY);
  const sold = () => db.selectFrom("payment").where("paidAt", "is not", null).where("amount", ">", 0).where("test", "=", false);
  const [users, fresh, plans, recent, unpaid, resumes, ai, changes] = await Promise.all([
    db.selectFrom("user").select((e) => e.fn.countAll().as("n")).executeTakeFirst(),
    db.selectFrom("user").select((e) => e.fn.countAll().as("n")).where("createdAt", ">=", week).executeTakeFirst(),
    sold().select((e) => ["plan", e.fn.countAll().as("n"), e.fn.sum("amount").as("paise")]).groupBy("plan").orderBy("plan", "desc").execute(),
    sold().select((e) => [e.fn.countAll().as("n"), e.fn.sum("amount").as("paise")]).where("paidAt", ">=", weekMs).executeTakeFirst(),
    // Without an account there is nobody to help, so those are left out.
    db.selectFrom("payment").select((e) => e.fn.countAll().as("n")).where("paidAt", "is", null).where("userId", "is not", null).executeTakeFirst(),
    db.selectFrom("resume").select((e) => e.fn.countAll().as("n")).executeTakeFirst(),
    db.selectFrom("ai_use").select((e) => e.fn.sum("used").as("n")).executeTakeFirst(),
    log().limit(20).execute(),
  ]);
  return {
    users: num(users?.n), newUsers: num(fresh?.n), resumes: num(resumes?.n), ai: num(ai?.n), unpaid: num(unpaid?.n),
    orders: plans.reduce((n, p) => n + num(p.n), 0), paise: plans.reduce((n, p) => n + num(p.paise), 0),
    weekOrders: num(recent?.n), weekPaise: num(recent?.paise),
    plans: plans.map((p) => ({ name: planName(p.plan), n: num(p.n), paise: num(p.paise) })), changes,
  };
}

export async function customers(q: string, wanted: number, now = Date.now()) {
  const page = pageOf(wanted), like = `%${q.trim().slice(0, 100).replace(/[\\%_]/g, "\\$&")}%`;
  const found = () => db.selectFrom("user").$if(Boolean(q.trim()), (k) => k.where((e) => e.or([e("name", "ilike", like), e("email", "ilike", like)])));
  const [total, rows] = await Promise.all([
    found().select((e) => e.fn.countAll().as("n")).executeTakeFirst(),
    found().select(["id", "name", "email", "createdAt"]).orderBy("createdAt", "desc").orderBy("id").limit(SIZE).offset((page - 1) * SIZE).execute(),
  ]);
  const ids = rows.map((r) => r.id);
  const [paid, counts] = ids.length ? await Promise.all([
    db.selectFrom("payment").select(["userId", "plan", "paidAt"]).where("userId", "in", ids).where("paidAt", "is not", null).execute(),
    db.selectFrom("resume").select((e) => ["userId", e.fn.countAll().as("n")]).where("userId", "in", ids).groupBy("userId").execute(),
  ]) : [[], []];
  return {
    total: num(total?.n), page, pages: Math.max(1, Math.ceil(num(total?.n) / SIZE)),
    rows: rows.map((r) => {
      const best = paid.filter((p) => p.userId === r.id && ends(p) > now).sort((a, b) => ends(b) - ends(a))[0];
      return { ...r, resumes: num(counts.find((c) => c.userId === r.id)?.n), plan: best ? planName(best.plan) : null, until: best ? ends(best) : 0 };
    }),
  };
}

export async function customer(id: string, now = Date.now()) {
  const user = await db.selectFrom("user").select(["id", "name", "email", "emailVerified", "createdAt"]).where("id", "=", id).executeTakeFirst();
  if (!user) return null;
  const [accounts, resumes, payments, ai, wallet, changes] = await Promise.all([
    db.selectFrom("account").select("providerId").where("userId", "=", id).execute(),
    // Never the text: only what is needed to tell one resume from another.
    db.selectFrom("resume").select(["id", "updatedAt", sql<string | null>`body->'design'->>'template'`.as("template")]).where("userId", "=", id).orderBy("updatedAt", "desc").execute(),
    db.selectFrom("payment").selectAll().where("userId", "=", id).orderBy("createdAt", "desc").execute(),
    allowance(id), points(id),
    log().where("admin_log.userId", "=", id).limit(100).execute(),
  ]);
  const uses = payments.length ? await db.selectFrom("template_use").select(["orderId", "template"]).where("orderId", "in", payments.map((p) => p.orderId)).execute() : [];
  return {
    user, logins: accounts.map((a) => (a.providerId === "credential" ? "Password" : a.providerId === "google" ? "Google" : a.providerId)),
    resumes: resumes.map((r) => ({ id: r.id, updatedAt: Number(r.updatedAt), template: r.template ? getTemplate(r.template).name : "No template" })),
    ai: { ...ai, used: ai.total - ai.left }, points: wallet.points, friends: wallet.friends, changes,
    plans: payments.filter((p) => p.paidAt).map((p) => ({ orderId: p.orderId, name: planName(p.plan), amount: p.amount, test: p.test, paidAt: Number(p.paidAt), until: ends(p), on: ends(p) > now, places: isPlan(p.plan) ? PLANS[p.plan].templates : 0, used: uses.filter((u) => u.orderId === p.orderId).map((u) => getTemplate(u.template).name) })),
    unpaid: payments.filter((p) => !p.paidAt).map((p) => ({ orderId: p.orderId, name: planName(p.plan), amount: p.amount, createdAt: Number(p.createdAt) })),
  };
}

export const SHOWS = ["paid", "unpaid", "given", "all"] as const;
export type Show = (typeof SHOWS)[number];
export async function payments(show: Show, q: string, wanted: number) {
  const page = pageOf(wanted), id = q.trim().slice(0, 100);
  const found = () => db.selectFrom("payment").leftJoin("user", "user.id", "payment.userId")
    .$if(show === "paid", (k) => k.where("paidAt", "is not", null).where("amount", ">", 0).where("test", "=", false)).$if(show === "unpaid", (k) => k.where("paidAt", "is", null).where("payment.userId", "is not", null)).$if(show === "given", (k) => k.where("amount", "=", 0))
    .$if(Boolean(id), (k) => k.where((e) => e.or([e("payment.orderId", "=", id), e("payment.paymentId", "=", id), e("user.email", "=", id.toLowerCase())])));
  const [total, rows] = await Promise.all([
    found().select((e) => e.fn.countAll().as("n")).executeTakeFirst(),
    found().select(["payment.orderId", "payment.paymentId", "payment.userId", "payment.plan", "payment.amount", "payment.test", "payment.createdAt", "payment.paidAt", "user.email"]).orderBy("payment.createdAt", "desc").orderBy("payment.orderId").limit(SIZE).offset((page - 1) * SIZE).execute(),
  ]);
  return { total: num(total?.n), page, pages: Math.max(1, Math.ceil(num(total?.n) / SIZE)), rows: rows.map((r) => ({ ...r, plan: planName(r.plan), given: r.orderId.startsWith(GIFT) })) };
}

// `key` is made once for each form, so pressing twice, or sending again after a lost connection, gives only once.
const key = z.string().regex(/^[\w-]{16,64}$/), userId = z.string().min(1).max(100), why = z.string().trim().max(200);
export const changeSchema = z.discriminatedUnion("do", [
  z.object({ do: z.literal("ai"), key, userId, amount: z.number().int().min(1).max(100), why }),
  z.object({ do: z.literal("plan"), key, userId, plan: z.enum(["single", "pass"]), resumeId: z.string().max(64).optional(), why }),
  z.object({ do: z.literal("check"), orderId: z.string().min(1).max(100) }),
]);
export type Change = z.infer<typeof changeSchema>;

/** Makes one change and writes it down. Gives what to tell the admin, and a status when it was refused. */
export async function change(admin: string, c: Change): Promise<[string, number?]> {
  const createdAt = String(Date.now());
  if (c.do === "check") {
    const p = await db.selectFrom("payment").select(["userId", "plan", "paidAt"]).where("orderId", "=", c.orderId).executeTakeFirst();
    if (!p) return ["That order was not found.", 404];
    if (p.paidAt) return ["This order is already marked as paid."];
    if (!payReady || !c.orderId.startsWith("order_")) return ["Only real Razorpay orders can be checked.", 400];
    let paymentId: string | null;
    try { paymentId = await paidAtRazorpay(c.orderId); } catch { return ["Razorpay could not be reached. Nothing was changed. Try again.", 502]; }
    if (!paymentId) return ["Razorpay has no completed payment for this order. Nothing was changed."];
    const [r] = await markPaid(c.orderId, paymentId);
    if (r?.numUpdatedRows) await db.insertInto("admin_log").values({ id: crypto.randomUUID(), admin, userId: p.userId, what: `Unlocked ${planName(p.plan)} after checking Razorpay (${c.orderId})`, why: "", createdAt }).execute();
    return ["Razorpay confirms the payment. The plan is unlocked now."];
  }
  const user = await db.selectFrom("user").select("id").where("id", "=", c.userId).executeTakeFirst();
  if (!user) return ["That customer was not found.", 404];
  if (c.do === "plan" && c.plan === "single" && !(c.resumeId && (await db.selectFrom("resume").select("id").where("userId", "=", c.userId).where("id", "=", c.resumeId).executeTakeFirst()))) return ["Choose which resume this plan is for.", 400];
  return db.transaction().execute(async (t): Promise<[string, number?]> => {
    const what = c.do === "ai" ? `Gave ${c.amount} AI ${c.amount === 1 ? "request" : "requests"}` : `Gave the plan ${PLANS[c.plan].name}, ${PLANS[c.plan].days} days`;
    const first = await t.insertInto("admin_log").values({ id: c.key, admin, userId: c.userId, what, why: c.why, createdAt }).onConflict((k) => k.doNothing()).executeTakeFirst();
    if (!first.numInsertedOrUpdatedRows) return ["This was already done."];
    if (c.do === "ai") await t.insertInto("ai_gift").values({ id: c.key, userId: c.userId, amount: c.amount, createdAt }).execute();
    else await t.insertInto("payment").values({ orderId: GIFT + c.key, userId: c.userId, plan: c.plan, resumeId: c.plan === "single" ? c.resumeId! : null, amount: 0, points: 0, paymentId: null, createdAt, paidAt: createdAt }).execute();
    return [`${what}.`];
  });
}
