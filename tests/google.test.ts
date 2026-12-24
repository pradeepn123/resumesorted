import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

// A private database and a stand-in for Google: nothing leaves this computer.
Object.assign(process.env, { LOCAL_DB_DIR: mkdtempSync(join(tmpdir(), "google-")), DATABASE_URL: "", BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret", BETTER_AUTH_URL: "http://localhost", GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "sec", RESEND_API_KEY: "", SMTP_URL: "" });
let profile: Record<string, unknown> = {};
const part = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
globalThis.fetch = (async () => Response.json({ access_token: "a", token_type: "Bearer", expires_in: 3600, scope: "openid email profile", id_token: `${part({ alg: "RS256" })}.${part({ iss: "https://accounts.google.com", aud: "id", exp: Date.now() / 1000 + 3600, ...profile })}.x` })) as typeof fetch;

test("Google opens an account made with a password, and locks out whoever set an unconfirmed one", async () => {
  const { auth, dbReady } = await import("../src/lib/server/auth"), { db } = await import("../src/lib/server/db");
  after(() => db.destroy()); await dbReady();
  const jar = (r: Response) => r.headers.getSetCookie().map((c) => c.split(";")[0]).join("; "), me = async (cookie: string) => (await auth.api.getSession({ headers: new Headers({ cookie }) }))?.user;
  const join_ = async (email: string) => jar(await auth.api.signUpEmail({ body: { email, name: "T", password: "password 1" }, asResponse: true }));
  const withPassword = async (email: string) => (await auth.api.signInEmail({ body: { email, password: "password 1" }, asResponse: true })).status;
  const google = async (email: string, sub: string, email_verified = true) => {
    profile = { sub, email, email_verified, name: "G" };
    const start = await auth.api.signInSocial({ body: { provider: "google", callbackURL: "/dashboard", errorCallbackURL: "/login?google=1" }, asResponse: true }), state = new URL((await start.json()).url).searchParams.get("state");
    const back = await auth.handler(new Request(`http://localhost/api/auth/callback/google?code=c&state=${state}`, { headers: { cookie: jar(start) } }));
    return { to: back.headers.get("location") ?? "", cookie: jar(back) };
  };
  const old = await join_("a@example.com"), id = (await me(old))!.id;
  await db.insertInto("resume").values({ userId: id, id: "r1", body: "{}" as never, updatedAt: "1" }).execute();

  const no = await google("a@example.com", "g0", false); assert.match(no.to, /google=1.*error=/, "an address Google has not confirmed opens nothing"); assert.ok(await me(old)); assert.equal(await withPassword("a@example.com"), 200);
  const older = jar(await auth.api.signInEmail({ body: { email: "a@example.com", password: "password 1" }, asResponse: true }));
  const yes = await google("A@example.com", "g1"); assert.match(yes.to, /dashboard$/); assert.equal((await me(yes.cookie))!.id, id, "the same account");
  assert.equal((await db.selectFrom("resume").select("id").where("userId", "=", id).execute()).length, 1, "its resumes stay");
  assert.equal(await me(older), undefined, "older logins end"); assert.equal(await withPassword("a@example.com"), 401, "the unconfirmed password stops working");
  assert.equal((await me((await google("a@example.com", "g1")).cookie))!.id, id, "and again next time");

  // A confirmed account keeps its password: its owner set it.
  await join_("b@example.com"); await db.updateTable("user").set({ emailVerified: true }).where("email", "=", "b@example.com").execute();
  assert.match((await google("b@example.com", "g2")).to, /dashboard$/); assert.equal(await withPassword("b@example.com"), 200);
  assert.match((await google("new@example.com", "g3")).to, /dashboard$/, "a new person gets an account");
});
