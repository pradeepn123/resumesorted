import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { stepFor } from "../src/lib/count";

Object.assign(process.env, { LOCAL_DB_DIR: mkdtempSync(join(tmpdir(), "visits-")), DATABASE_URL: "", BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret", BETTER_AUTH_URL: "http://localhost", RESEND_API_KEY: "", SMTP_URL: "", BREVO_API_KEY: "", ADMIN_EMAILS: "boss@example.com" });

test("which step a page belongs to", () => {
  for (const [p, s] of [["/", null], ["/create", null], ["/create/ai", null], ["/create/abc", "start"], ["/builder/abc", "start"], ["/letter/abc", "start"], ["/cover-letter", null], ["/download/abc", "checkout"]] as const) assert.equal(stepFor(p), s, p);
});
test("visitors, steps and clicks are counted per person per day", async () => {
  const { auth, dbReady } = await import("../src/lib/server/auth"), { db } = await import("../src/lib/server/db"), { daily, dayOf, seen } = await import("../src/lib/server/visits"), { POST } = await import("../src/app/api/seen/route");
  after(() => db.destroy()); await dbReady();
  assert.equal(dayOf(Date.parse("2027-01-01T18:29:00Z")), "2027-01-01"); assert.equal(dayOf(Date.parse("2027-01-01T18:31:00Z")), "2027-01-02", "a day starts at midnight in India");
  const now = Date.parse("2027-01-05T12:00:00Z"), before = now - 86_400_000;
  assert.deepEqual((await daily(7, now)).rows.map((r) => [r.day, r.visit, r.clicks]), [["2027-01-05", 0, null]], "nothing yet");
  await seen("a", "visit", 0, before); await seen("a", "visit", 3, before);
  for (const [step, clicks] of [["visit", 0], ["start", 4], ["start", 0], ["checkout", 2], ["pay", 1], ["download", 3], ["clicks", 9], ["download", 5]] as const) await seen("a", step, clicks, now);
  await seen("b", "visit", 0, now); await seen("b", "download", 20, now); await seen("c", "visit", 1, now);
  const pay = { userId: null, plan: "pass", resumeId: null, paymentId: null, createdAt: "1", paidAt: String(now) };
  await db.insertInto("payment").values([{ ...pay, orderId: "1", amount: 11900 }, { ...pay, orderId: "2", amount: 11900, test: true }, { ...pay, orderId: "3", amount: 0 }].map((p) => ({ test: false, ...p }))).execute();
  const d = await daily(7, now), [r, y] = d.rows; assert.equal(d.rows.length, 2, "from the first day counted"); assert.equal(d.began, "2027-01-04");
  assert.deepEqual([r.visit, r.views, r.start, r.checkout, r.pay, r.paid, r.download, r.files], [3, 3, 1, 1, 1, 1, 2, 3]); assert.equal(r.clicks, 15, "10 and 20 clicks: later ones do not count"); assert.deepEqual([y.visit, y.views, y.download], [1, 2, 0]);
  assert.equal(d.sum("visit"), 4); assert.equal(d.clicks, 15); assert.equal((await daily(1, now)).rows.length, 1);

  // Through the address the browser uses.
  const people = async () => (await daily(1)).sum("visit"), id = () => crypto.randomUUID();
  const send = async (body: unknown, more: Record<string, string> = {}) => { const res = await POST(new Request("http://localhost/api/seen", { method: "POST", headers: { host: "localhost", "user-agent": "A browser", ...more }, body: JSON.stringify(body) })); assert.equal(res.status, 204); };
  const one = { id: id(), step: "visit", clicks: 0 }; await send(one); await send(one); assert.equal(await people(), 1);
  for (const bad of [null, {}, { ...one, id: "x" }, { ...one, id: id(), step: "hack" }, { ...one, id: id(), clicks: -1 }, { ...one, id: id(), clicks: 1e9 }]) await send(bad);
  await send({ ...one, id: id() }, { "user-agent": "Googlebot/2.1" }); await send({ ...one, id: id() }, { origin: "https://evil.example" }); assert.equal(await people(), 1);
  const jar = async (email: string) => (await auth.api.signUpEmail({ body: { email, name: "T", password: "password 1" }, asResponse: true })).headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  await send({ ...one, id: id() }, { cookie: await jar("boss@example.com") }); assert.equal(await people(), 1, "the owner is not a visitor");
  await send({ ...one, id: id() }, { cookie: await jar("customer@example.com") }); assert.equal(await people(), 2); assert.equal((await daily(1)).sum("joined"), 2);
  for (let i = 0; i < 260; i++) await send({ ...one, id: id() }, { "x-forwarded-for": "9.9.9.9" }); assert.equal(await people(), 242, "a flood from one address stops");
});
