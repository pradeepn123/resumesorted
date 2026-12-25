import assert from "node:assert/strict";
import { test } from "node:test";

test("Brevo sends without your own domain, and never locks new accounts out", async () => {
  Object.assign(process.env, { RESEND_API_KEY: "", BREVO_API_KEY: "k", MAIL_FROM: "ResumeSorted <a@gmail.com>", SMTP_URL: "" });
  let url = "", o: RequestInit = {}, status = 201;
  globalThis.fetch = (async (u: string, i: RequestInit) => { url = u; o = i; return new Response("{}", { status }); }) as typeof fetch;
  const { sendMail, mailReady, mustConfirm } = await import("../src/lib/server/mail");
  assert.ok(mailReady); assert.equal(mustConfirm, false); await sendMail("x@y.co", "Hi", "Text");
  assert.equal(url, "https://api.brevo.com/v3/smtp/email"); assert.equal((o.headers as Record<string, string>)["api-key"], "k");
  assert.deepEqual(JSON.parse(String(o.body)), { sender: { name: "ResumeSorted", email: "a@gmail.com" }, to: [{ email: "x@y.co" }], subject: "Hi", textContent: "Text" });
  status = 401; await assert.rejects(sendMail("x@y.co", "Hi", "Text"));
});
