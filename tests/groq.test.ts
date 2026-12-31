import assert from "node:assert/strict";
import { test } from "node:test";
import { AiError, answer } from "../src/lib/server/ai";
import type { Ask } from "../src/lib/ai";

const letter: Ask = { task: "letter", mode: "new", role: "Store Manager", company: "Fabrikam", ask: "I led a team of six.", text: "", resume: "Asha Rao", jobAd: "" };
const points: Ask = { task: "write", mode: "new", kind: "points", section: "Experience", entry: "Team Lead", ask: "I led a team of six", text: "", resume: "", jobAd: "" };
const said = (content: string, finish_reason = "stop") => Response.json({ choices: [{ message: { content }, finish_reason }] });
const bad = (status: number) => Response.json({ error: { code: "json_validate_failed", message: "Failed" } }, { status });

/** Runs one request against made-up replies from Groq, and returns what was sent. */
async function groq(ask: Ask, replies: Response[]) {
  const real = globalThis.fetch, was = [process.env.AI_PROVIDER, process.env.GROQ_API_KEY], sent: Record<string, unknown>[] = [], log = console.error;
  process.env.AI_PROVIDER = "groq"; process.env.GROQ_API_KEY = "test"; console.error = () => {};
  globalThis.fetch = (async (_: unknown, init: RequestInit) => { sent.push(JSON.parse(String(init.body))); return replies.shift()!; }) as typeof fetch;
  try { return { sent, out: await answer(ask).catch((e) => e) }; }
  finally { globalThis.fetch = real; console.error = log; ["AI_PROVIDER", "GROQ_API_KEY"].forEach((k, i) => { if (was[i] === undefined) delete process.env[k]; else process.env[k] = was[i]; }); }
}

test("a letter is asked for and read as plain text", async () => {
  const { sent, out } = await groq(letter, [said("Here is your letter:\n\nDear Hiring Manager,\n\nI am applying for **Store Manager** at [company].\n\nI led a team of six.\n\nYours sincerely,")]);
  assert.equal(sent.length, 1); assert.ok(!("response_format" in sent[0]));
  assert.equal(out.body, "I am applying for Store Manager at Fabrikam.\n\nI led a team of six.");
});
test("a failed, empty or cut off answer is tried once more", async () => {
  for (const first of [bad(400), bad(500), said(""), said("I am apply", "length")]) { const { sent, out } = await groq(letter, [first, said("I led a team of six.")]); assert.equal(sent.length, 2); assert.equal(out.body, "I led a team of six."); }
  const { sent, out } = await groq(points, [bad(400), said('{"options":["Led a team of six"]}')]); assert.ok("response_format" in sent[1]); assert.deepEqual(out.options, ["Led a team of six"]);
});
test("it stops after two tries, and never repeats when the limit is reached", async () => {
  const twice = await groq(letter, [bad(400), bad(400)]); assert.equal(twice.sent.length, 2); assert.ok(twice.out instanceof AiError);
  const limit = await groq(letter, [bad(429)]); assert.equal(limit.sent.length, 1); assert.equal(limit.out.status, 503);
});
