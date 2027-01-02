import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

// A private database, and stand-ins for Google and Razorpay: nothing leaves this computer.
Object.assign(process.env, { LOCAL_DB_DIR: mkdtempSync(join(tmpdir(), "admin-")), DATABASE_URL: "", BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret", BETTER_AUTH_URL: "http://localhost", GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "sec", RAZORPAY_KEY_ID: "id", RAZORPAY_KEY_SECRET: "sec", RESEND_API_KEY: "", SMTP_URL: "", BREVO_API_KEY: "", ADMIN_EMAILS: "Boss@example.com, second@example.com" });
let profile: Record<string, unknown> = {}, items: unknown[] = [], down = false;
const part = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
globalThis.fetch = (async (u: string | URL | Request) => String(u instanceof Request ? u.url : u).includes("razorpay") ? (down ? new Response("", { status: 500 }) : Response.json({ items }))
  : Response.json({ access_token: "a", token_type: "Bearer", expires_in: 3600, scope: "openid email profile", id_token: `${part({ alg: "RS256" })}.${part({ iss: "https://accounts.google.com", aud: "id", exp: Date.now() / 1000 + 3600, ...profile })}.x` })) as typeof fetch;

test("the admin panel: who gets in, what it shows, and what it can change", async () => {
  const { auth, dbReady } = await import("../src/lib/server/auth"), { db } = await import("../src/lib/server/db"), admin = await import("../src/lib/server/admin"), { access } = await import("../src/lib/server/pay"), { allowance } = await import("../src/lib/server/ai"), { POST } = await import("../src/app/api/admin/route");
  after(() => db.destroy()); await dbReady();
  const jar = (r: Response) => r.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const join_ = async (email: string, name = "T") => { const r = await auth.api.signUpEmail({ body: { email, name, password: "password 1" }, asResponse: true }); return { cookie: jar(r), id: (await r.json()).user.id as string }; };
  const google = async (email: string, sub: string) => {
    profile = { sub, email, email_verified: true, name: "G" };
    const start = await auth.api.signInSocial({ body: { provider: "google", callbackURL: "/" }, asResponse: true }), state = new URL((await start.json()).url).searchParams.get("state");
    return jar(await auth.handler(new Request(`http://localhost/api/auth/callback/google?code=c&state=${state}`, { headers: { cookie: jar(start) } })));
  };
  const is = async (cookie: string) => (await admin.adminFrom(new Headers({ cookie }))).is;
  const send = async (cookie: string, body: unknown, more = {}) => { const r = await POST(new Request("http://localhost/api/admin", { method: "POST", headers: { cookie, ...more }, body: JSON.stringify(body) })); return { status: r.status, ...(await r.json()) as { message?: string; error?: string } }; };

  // Who gets in.
  assert.equal(await is(""), "no"); const asha = await join_("asha@example.com", "Asha Rao"); assert.equal(await is(asha.cookie), "no");
  const fake = await join_("boss@example.com"); assert.equal(await is(fake.cookie), "no", "signing up with the admin's email is not enough");
  assert.equal(await is(await google("other@example.com", "g1")), "no", "a Google login with another email");
  const boss = await google("boss@example.com", "g2"); assert.equal(await is(boss), "yes"); assert.equal(await is(fake.cookie), "no", "the stranger's login has ended");
  await join_("second@example.com"); await db.updateTable("user").set({ emailVerified: true }).where("email", "=", "second@example.com").execute();
  const password = jar(await auth.api.signInEmail({ body: { email: "second@example.com", password: "password 1" }, asResponse: true })); assert.equal(await is(password), "google", "the right person with a password is asked for Google");
  const was = process.env.ADMIN_EMAILS; for (const v of ["", " , ", "boss@example.co"]) { process.env.ADMIN_EMAILS = v; assert.equal(await is(boss), "no", "removed from the list, or no list"); } process.env.ADMIN_EMAILS = was;

  const key = (n: number) => `key-number-0000${n}`, gift = { do: "ai", key: key(1), userId: asha.id, amount: 10, why: "Sorry" };
  for (const c of ["", asha.cookie, password]) assert.deepEqual(await send(c, gift), { status: 404, error: "Not found." });
  assert.equal((await send(boss, gift, { origin: "https://evil.example" })).status, 403);
  assert.equal((await allowance(asha.id)).total, 5, "nothing was given");

  // AI requests: given once, however often it is sent.
  assert.equal((await send(boss, gift)).message, "Gave 10 AI requests."); assert.equal((await send(boss, gift)).message, "This was already done."); assert.equal((await allowance(asha.id)).total, 15);
  for (const bad of [{ ...gift, amount: 0 }, { ...gift, amount: -5 }, { ...gift, amount: 101 }, { ...gift, amount: 1.5 }, { ...gift, key: "x" }, { do: "delete", userId: asha.id }, null]) assert.equal((await send(boss, bad)).status, 400);
  assert.equal((await send(boss, { ...gift, key: key(2), userId: "nobody" })).status, 404);

  // Plans given by hand work like paid ones, but are not money.
  await db.insertInto("resume").values(["r1", "r2"].map((id) => ({ userId: asha.id, id, body: JSON.stringify({ name: "SECRET TITLE", design: { template: "atlas" }, data: { basics: { name: "SECRET TEXT" } } }) as never, updatedAt: "5" }))).execute();
  const single = { do: "plan", key: key(3), userId: asha.id, plan: "single", why: "" };
  assert.equal((await send(boss, single)).status, 400); assert.equal((await send(boss, { ...single, resumeId: "not-theirs" })).status, 400);
  assert.equal((await send(boss, { ...single, resumeId: "r1" })).status, 200); assert.ok((await access(asha.id, "r1")).from); assert.equal((await access(asha.id, "r2")).from, null);
  assert.equal((await send(boss, { ...single, key: key(4), plan: "pass" })).status, 200); assert.equal((await access(asha.id, "r2")).pass!.left, 5);
  let o = await admin.overview(); assert.deepEqual([o.orders, o.paise, o.unpaid], [0, 0, 0]);

  // An order that did not unlock: only Razorpay's word counts.
  const order = (orderId: string) => db.insertInto("payment").values({ orderId, userId: asha.id, plan: "pass", resumeId: null, amount: 11900, paymentId: null, createdAt: "1", paidAt: null }).execute(), check = (orderId: string) => send(boss, { do: "check", orderId });
  await order("order_1"); const paidAt = async () => (await db.selectFrom("payment").select(["paidAt", "paymentId"]).where("orderId", "=", "order_1").executeTakeFirstOrThrow());
  down = true; assert.equal((await check("order_1")).status, 502); down = false;
  for (const no of [[], [{ id: "p", status: "failed", order_id: "order_1" }], [{ id: "p", status: "authorized", order_id: "order_1" }], [{ id: "p", status: "captured", order_id: "order_2" }]]) { items = no; assert.match((await check("order_1")).message!, /no completed payment/); assert.equal((await paidAt()).paidAt, null); }
  items = [{ id: "pay_9", status: "captured", order_id: "order_1" }]; assert.match((await check("order_1")).message!, /unlocked/); assert.equal((await paidAt()).paymentId, "pay_9"); assert.match((await check("order_1")).message!, /already/); assert.equal((await check("order_404")).status, 404);
  await order("order_3"); o = await admin.overview(); assert.deepEqual([o.orders, o.paise, o.unpaid, o.weekPaise], [1, 11900, 1, 11900]); assert.equal(o.changes.length, 4, "each change is written down once"); assert.equal(o.changes[0].admin, "boss@example.com");

  // Test payments and orders nobody owns are kept, but not counted.
  await db.insertInto("payment").values([{ orderId: "order_t", userId: asha.id, plan: "single", resumeId: "r1", amount: 9900, test: true, paymentId: "t", createdAt: "1", paidAt: "1" }, { orderId: "order_g", userId: null, plan: "single", resumeId: "r", amount: 2900, paymentId: null, createdAt: "1", paidAt: null }]).execute();
  o = await admin.overview(); assert.deepEqual([o.orders, o.paise, o.unpaid], [1, 11900, 1]); assert.deepEqual(await Promise.all((["paid", "unpaid", "all"] as const).map(async (s) => (await admin.payments(s, "", 1)).total)), [1, 1, 6]);
  await db.deleteFrom("payment").where("orderId", "in", ["order_t", "order_g"]).execute();

  // What is shown.
  const c = (await admin.customer(asha.id))!; assert.equal(c.resumes.length, 2); assert.ok(!JSON.stringify([c, o, await admin.customers("", 1)]).includes("SECRET"), "nothing from inside a resume"); assert.equal(c.plans.length, 3); assert.equal(c.unpaid.length, 1); assert.equal(c.ai.total, 5 + 10 + 10 + 40 + 40);
  assert.equal(await admin.customer("nobody"), null);
  for (const [q, n] of [["ASHA", 1], ["rao", 1], ["example.com", 4], ["%", 0], ["_", 0], ["' or 1=1 --", 0], ["", 4]] as const) assert.equal((await admin.customers(q, 1)).total, n, q);
  assert.equal((await admin.customers("", 1)).rows.find((r) => r.id === asha.id)!.plan, "5 templates"); assert.equal((await admin.customers("", NaN)).page, 1);
  for (const [show, n] of [["paid", 1], ["unpaid", 1], ["given", 2], ["all", 4]] as const) assert.equal((await admin.payments(show, "", 1)).total, n); assert.equal((await admin.payments("all", "pay_9", 1)).total, 1); assert.equal((await admin.payments("all", "Asha@example.com", 1)).total, 4);

  // A deleted account: the money stays in the books, the gifts go.
  await db.deleteFrom("user").where("id", "=", asha.id).execute(); assert.equal((await admin.overview()).paise, 11900); assert.equal((await admin.payments("paid", "", 1)).rows[0].userId, null); assert.equal((await db.selectFrom("ai_gift").selectAll().execute()).length, 0);
  await auth.api.signOut({ headers: new Headers({ cookie: boss }) }); assert.equal(await is(boss), "no"); assert.equal((await db.selectFrom("admin_login").selectAll().execute()).length, 0);
});
