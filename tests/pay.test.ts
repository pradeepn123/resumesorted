import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

// A private database and a stand-in for Razorpay: nothing leaves this computer.
Object.assign(process.env, { LOCAL_DB_DIR: mkdtempSync(join(tmpdir(), "pay-")), DATABASE_URL: "", BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret", BETTER_AUTH_URL: "http://localhost", RAZORPAY_KEY_ID: "id", RAZORPAY_KEY_SECRET: "sec", RAZORPAY_WEBHOOK_SECRET: "hook" });
let n = 0, sent: { amount: number } | null = null;
globalThis.fetch = (async (_u: string, o: RequestInit) => { sent = JSON.parse(String(o.body)); return Response.json({ id: `order_${++n}` }); }) as typeof fetch;
const hmac = (k: string, b: string) => createHmac("sha256", k).update(b).digest("hex");

test("order, confirmation and webhook unlock only what was bought", async () => {
  const { auth, dbReady } = await import("../src/lib/server/auth");
  const { db } = await import("../src/lib/server/db");
  const pay = await import("../src/lib/server/pay");
  const verify = (await import("../src/app/api/pay/verify/route")).POST, order = (await import("../src/app/api/pay/order/route")).POST, hook = (await import("../src/app/api/pay/webhook/route")).POST, docx = (await import("../src/app/api/export/docx/route")).POST;
  const { mayDownload } = await import("../src/lib/plans"), can = async (id: string, resume: string, template = "ledger") => mayDownload(await pay.access(id, resume), template);
  after(() => db.destroy());
  await dbReady();
  const join_ = async (email: string, invite = "") => { const r = await auth.api.signUpEmail({ body: { email, name: "T", password: "password 1" }, headers: new Headers(invite ? { cookie: `resumesorted-invite=${invite}` } : {}), asResponse: true }); return { cookie: r.headers.getSetCookie().map((c) => c.split(";")[0]).join("; "), id: (await r.json()).user.id as string }; };
  const a = await join_("a@example.com"), b = await join_("b@example.com");
  const req = (who: { cookie: string } | null, body: unknown) => new Request("http://localhost/x", { method: "POST", body: JSON.stringify(body), headers: who ? { cookie: who.cookie } : {} });
  await db.insertInto("resume").values(["r1", "r2"].map((id) => ({ userId: a.id, id, body: "{}" as never, updatedAt: "1" }))).execute();

  assert.equal((await order(req(null, { plan: "single", resumeId: "r1", template: "ledger" }))).status, 401);
  assert.equal((await order(req(a, { plan: "toString", resumeId: "r1", template: "ledger" }))).status, 400);
  assert.equal((await order(req(b, { plan: "single", resumeId: "r1", template: "ledger" }))).status, 409);
  const { orderId } = await (await order(req(a, { plan: "single", resumeId: "r1", template: "ledger", amount: 1 }))).json();
  assert.equal(sent!.amount, 2900);
  assert.equal((await can(a.id, "r1")), false);
  assert.equal((await verify(req(a, { orderId, paymentId: "p1", signature: hmac("wrong", `${orderId}|p1`) }))).status, 400);
  assert.equal((await verify(req(b, { orderId, paymentId: "p1", signature: hmac("sec", `${orderId}|p1`) }))).status, 404);
  assert.equal((await can(a.id, "r1")), false);
  assert.equal((await verify(req(a, { orderId, paymentId: "p1", signature: hmac("sec", `${orderId}|p1`) }))).status, 200);
  assert.equal((await can(a.id, "r1")), true); assert.equal((await can(a.id, "r2")), false); assert.equal((await can(b.id, "r1")), false);

  const second = await (await order(req(a, { plan: "pass", resumeId: "r2", template: "ledger" }))).json();
  const raw = JSON.stringify({ event: "order.paid", payload: { payment: { entity: { id: "p2", order_id: second.orderId } } } });
  const call = (sig: string) => hook(new Request("http://localhost/x", { method: "POST", body: raw, headers: { "x-razorpay-signature": sig } }));
  assert.equal((await call(hmac("sec", raw))).status, 400); assert.equal((await can(a.id, "r2")), false);
  assert.equal((await call(hmac("hook", raw))).status, 200); assert.equal((await can(a.id, "r2")), true);

  const { developerSample } = await import("../src/lib/sample"); const { designFor } = await import("../src/lib/templates");
  const doc = { id: "r1", name: "x", updatedAt: 1, design: designFor("ledger"), data: developerSample() };
  assert.equal((await docx(req(b, doc))).status, 402); assert.equal((await docx(req(a, doc))).status, 200);

  // Invites: 2 points each way, only for a real code, and never for an account that already exists.
  const { wallet } = await import("../src/lib/server/rewards"), points = async (id: string) => (await wallet(id)).points, code = (await wallet(b.id)).code;
  assert.equal((await wallet(b.id)).code, code, "the link stays the same"); assert.equal(await points(b.id), 0);
  const c = await join_("c@example.com", code); await join_("d@example.com", "zzzzzzzz");
  await auth.api.signInEmail({ body: { email: "a@example.com", password: "password 1" }, headers: new Headers({ cookie: `resumesorted-invite=${code}` }), asResponse: true });
  assert.equal(await points(b.id), 2); assert.equal(await points(c.id), 2); assert.equal((await wallet(b.id)).friends, 1);
  await db.insertInto("resume").values({ userId: b.id, id: "b0", body: "{}" as never, updatedAt: "1" }).execute();
  const full = await (await order(req(b, { plan: "pass", resumeId: "b0", template: "ledger", usePoints: false }))).json(); assert.equal(full.amount, 11900);
  const less = await (await order(req(b, { plan: "pass", resumeId: "b0", template: "ledger", points: 90 }))).json(); assert.equal(sent!.amount, 11662);
  assert.equal(await points(b.id), 2, "an unpaid order uses nothing");
  assert.equal((await verify(req(b, { orderId: less.orderId, paymentId: "p3", signature: hmac("sec", `${less.orderId}|p3`) }))).status, 200);
  assert.equal(await points(b.id), 0); assert.equal((await wallet(b.id)).spent, 2);

  // The pass covers 5 different resumes, even when many are asked for at once.
  const download = (await import("../src/app/api/pay/download/route")).POST;
  const got = await Promise.all(Array.from({ length: 24 }, (_, i) => download(req(b, { resumeId: `b${i}`, template: "ledger" })).then((r) => r.status)));
  assert.equal(got.filter((x) => x === 200).length, 5); assert.equal(got.filter((x) => x === 402).length, 19);
  const yes = got.indexOf(200), no = got.indexOf(402);
  assert.equal((await download(req(b, { resumeId: `b${yes}`, template: "ledger" }))).status, 200, "again is free"); assert.equal((await docx(req(b, { ...doc, id: `b${no}` }))).status, 402);
  assert.equal((await pay.access(b.id, `b${no}`)).pass!.left, 0);
  assert.equal((await order(req(b, { plan: "single", resumeId: "b0", template: "ledger" }))).status, got[0] === 200 ? 409 : 200);

  // The first download fixes the name. Another person's name is refused for PDF and Word, on the server.
  const paidOne = `b${yes}`, asName = (name: string) => ({ ...doc, id: paidOne, data: { ...doc.data, basics: { ...doc.data.basics, name } } }), pdf = async (name?: unknown) => (await download(req(b, { resumeId: paidOne, template: "ledger", name }))).status;
  assert.equal(await pdf(doc.data.basics.name), 200); assert.equal((await pay.access(b.id, paidOne)).name, null, "an example name is not fixed");
  assert.equal(await pdf("Rahul Shrama"), 200); assert.equal((await pay.access(b.id, paidOne)).name, "Rahul Shrama");
  assert.equal(await pdf("Rahul Sharma"), 200, "a spelling correction"); assert.equal((await docx(req(b, asName("Rahul Sharma")))).status, 200);
  assert.equal(await pdf("Vikram Singh"), 409); assert.equal((await docx(req(b, asName("Vikram Singh")))).status, 409); assert.equal(await pdf(), 409); assert.equal(await pdf({ a: 1 }), 409);
  assert.equal((await pay.access(b.id, paidOne)).name, "Rahul Shrama", "corrections do not move the fixed name");
  // This account logged in again above, which ended its first login.
  const back = await auth.api.signInEmail({ body: { email: "a@example.com", password: "password 1" }, asResponse: true }), a2 = { cookie: back.headers.getSetCookie().map((x) => x.split(";")[0]).join("; ") };
  assert.equal((await docx(req(a2, { ...doc, data: asName("Asha Rao").data }))).status, 200); assert.equal((await docx(req(a2, { ...doc, data: asName("Vikram Singh").data }))).status, 409, "the same for one resume");

  // One template for a single payment: fixed by the first download, for PDF and Word, on the server.
  await db.insertInto("resume").values({ userId: a.id, id: "t1", body: { design: { template: "metro" } } as never, updatedAt: "1" }).execute();
  await db.updateTable("payment").set({ paidAt: "1" }).where("orderId", "=", second.orderId).execute(); // the pass has ended
  const buy = async (who: { cookie: string }, resumeId: string, template: string, plan = "single") => { const r = await order(req(who, { plan, resumeId, template })); if (r.status !== 200) return r.status; const o = (await r.json()).orderId; return (await verify(req(who, { orderId: o, paymentId: "px", signature: hmac("sec", `${o}|px`) }))).status; };
  const inPdf = async (resumeId: string, template: unknown) => (await download(req(a2, { resumeId, template, name: "Asha Rao" }))).status, inWord = async (id: string, template: string) => (await docx(req(a2, { ...doc, id, design: designFor(template), data: asName("Asha Rao").data }))).status;
  assert.equal(await buy(a2, "t1", "atlas"), 200); assert.ok(await can(a.id, "t1", "horizon"), "still free to choose"); assert.equal(await buy(a2, "t1", "atlas"), 409, "not charged twice");
  assert.equal(await inPdf("t1", "nope"), 400); assert.equal(await inPdf("t1", undefined), 400);
  const race = await Promise.all(["atlas", "horizon", "metro"].map((t) => inPdf("t1", t))); assert.equal(race.filter((x) => x === 200).length, 1, "only one of three at the same moment");
  const kept = ["atlas", "horizon", "metro"][race.indexOf(200)], other_ = kept === "atlas" ? "horizon" : "atlas";
  assert.equal(await inPdf("t1", kept), 200); assert.equal(await inWord("t1", kept), 200); assert.equal(await inPdf("t1", other_), 402); assert.equal(await inWord("t1", other_), 402);
  assert.equal(await buy(a2, "t1", kept), 409); assert.equal(await buy(a2, "t1", other_), 200, "another template can be bought"); assert.equal(await inWord("t1", other_), 200); assert.equal(await inPdf("t1", kept), 200);
  // Resumes counted before templates were keep their place, once, however often the site starts.
  await db.updateTable("payment").set({ paidAt: String(Date.now()) }).where("orderId", "=", second.orderId).execute();
  await db.insertInto("download").values({ orderId: second.orderId, resumeId: "t1", createdAt: "1" }).execute();
  const { migrate } = await import("../src/lib/server/db"), count = async () => (await db.selectFrom("template_use").select("template").where("orderId", "=", second.orderId).execute()).map((x) => x.template);
  await migrate(async () => {}); assert.deepEqual(await count(), ["metro"]); await db.updateTable("resume").set({ body: { design: { template: "quill" } } as never }).where("id", "=", "t1").execute(); await migrate(async () => {}); assert.deepEqual(await count(), ["metro"]);

  // One device at a time: a new login ends the older one, only for that account. Accounts never see each other's resumes.
  const mine = (await import("../src/app/api/resumes/route")).GET, see = (who: { cookie: string }) => mine(new Request("http://localhost/x", { headers: { cookie: who.cookie } }));
  const login = async () => { const r = await auth.api.signInEmail({ body: { email: "b@example.com", password: "password 1" }, asResponse: true }); return { cookie: r.headers.getSetCookie().map((x) => x.split(";")[0]).join("; ") }; };
  assert.equal((await see(b)).status, 200); const newer = await login();
  assert.equal((await see(b)).status, 401, "the first device is logged out"); assert.equal((await download(req(b, { resumeId: `b${yes}`, template: "ledger" }))).status, 401);
  assert.equal((await see(newer)).status, 200); assert.equal((await download(req(newer, { resumeId: `b${yes}`, template: "ledger", name: "Rahul Sharma" }))).status, 200, "the plan moves with the login");
  const other = await see(c); assert.equal(other.status, 200, "someone else stays logged in"); assert.deepEqual((await other.json()).resumes, []);

  await db.deleteFrom("user" as "resume").where("id", "=", c.id).execute();
  assert.equal((await wallet(b.id)).friends, 0); assert.equal(await points(b.id), 0, "never below zero");
});
