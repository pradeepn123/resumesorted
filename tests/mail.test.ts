import assert from "node:assert/strict";
import { test } from "node:test";

test("emails go through Resend when it is set up", async () => {
  Object.assign(process.env, { RESEND_API_KEY: "k", MAIL_FROM: "ResumeSorted <a@b.co>", SMTP_URL: "" });
  let url = "", o: RequestInit = {}, status = 200;
  globalThis.fetch = (async (u: string, i: RequestInit) => { url = u; o = i; return new Response("{}", { status }); }) as typeof fetch;
  const { sendMail, mailReady } = await import("../src/lib/server/mail");
  assert.ok(mailReady); await sendMail("x@y.co", "Hi", "Text");
  assert.equal(url, "https://api.resend.com/emails"); assert.deepEqual(JSON.parse(String(o.body)), { from: "ResumeSorted <a@b.co>", to: "x@y.co", subject: "Hi", text: "Text" });
  status = 403; await assert.rejects(sendMail("x@y.co", "Hi", "Text"));
});
