import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

// A stand-in for the AI: no request leaves this computer.
Object.assign(process.env, { LOCAL_DB_DIR: mkdtempSync(join(tmpdir(), "ai-")), DATABASE_URL: "", BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret", BETTER_AUTH_URL: "http://localhost", GROQ_API_KEY: "test", AI_PROVIDER: "", AI_MODEL: "" });
let reply: () => Response, sent: any, calls = 0;
globalThis.fetch = (async (_u: unknown, o: RequestInit) => { calls++; sent = JSON.parse(String(o.body)); return reply(); }) as typeof fetch;
const says = (o: unknown) => () => Response.json({ choices: [{ message: { content: o ? JSON.stringify(o) : "{\"options\": [" } }] });

test("AI requests are limited, refunded on failure and validated", async () => {
  const { auth, dbReady } = await import("../src/lib/server/auth"), { db } = await import("../src/lib/server/db"), { POST } = await import("../src/app/api/ai/route"), { allowance } = await import("../src/lib/server/ai");
  after(() => db.destroy()); await dbReady();
  const r = await auth.api.signUpEmail({ body: { email: "a@example.com", name: "T", password: "password 1" }, asResponse: true });
  const cookie = r.headers.getSetCookie().map((c) => c.split(";")[0]).join("; "), id = (await r.json()).user.id as string;
  const write = { task: "write", mode: "new", kind: "points", section: "Experience", entry: "Developer", ask: "short", text: "", resume: "", jobAd: "" };
  const call = (body: unknown, c = cookie) => POST(new Request("http://localhost/api/ai", { method: "POST", body: JSON.stringify(body), headers: { cookie: c } }));
  const left = async () => (await allowance(id)).left;

  assert.equal((await call(write, "")).status, 401); assert.equal((await call({ ...write, ask: "x".repeat(601) })).status, 400); assert.equal(calls, 0);
  reply = says({ options: ["• Built a front\u2011end", "  "] });
  assert.deepEqual(await (await call(write)).json(), { options: ["Built a front-end"], left: 4 });
  assert.equal(sent.response_format.json_schema.strict, true); assert.match(sent.messages[1].content, /<request>\nshort/);
  for (const bad of [says(null), () => new Response("limit", { status: 429 }), () => new Response("no", { status: 401 })]) { reply = bad; assert.ok((await call(write)).status >= 500); assert.equal(await left(), 4); }
  reply = says({ options: ["Cut load time by 40% in 3 weeks with HTML5"] });
  assert.deepEqual((await (await call({ ...write, ask: "took three weeks" })).json()).options, ["Cut load time by [number]% in 3 weeks with HTML5"]); assert.equal(await left(), 3);
  const before0 = await left(); reply = says({ options: ["Developer, Acme, 2024", "Made A", "Fixed B"] });
  await db.updateTable("ai_use").set({ used: 0 }).execute();
  assert.deepEqual((await (await call({ ...write, mode: "improve", entry: "Developer, Acme, 2024", text: "a\nb" })).json()).options, ["Made A\nFixed B"]);
  await db.updateTable("ai_use").set({ used: 5 - before0 }).execute();
  reply = says({ name: "Asha", jobTitle: "Dev", email: "fake@example.com", phone: "", location: "", linkedin: "", github: "", website: "", summary: "S", experience: [], projects: [], education: [{ degree: "M.Sc in CS", field: "CS", school: "X", start: "2023", end: "2027", points: [] }], skills: [{ group: "", items: ["React", "SQL"] }, { group: "Other", items: [] }], certifications: [], languages: [] });
  const d = await (await call({ task: "draft", about: "I am Asha and I study B Tech until 2027" })).json();
  assert.equal(d.left, 0); assert.deepEqual(d.data.sections.map((s: any) => s.type), ["summary", "education", "experience", "skills"]); assert.equal(d.data.sections[3].items[0].text, "React, SQL"); assert.equal(d.data.sections[3].items.length, 1);
  assert.equal(d.data.basics.email, ""); const e = d.data.sections[1].items[0]; assert.deepEqual([e.title, e.start, e.end], ["[degree]", "", "2027"]);
  const before = calls; assert.equal((await call(write)).status, 402); assert.equal(calls, before);
  await db.insertInto("payment").values({ orderId: "o", userId: id, plan: "single", resumeId: "r", amount: 2900, paymentId: "p", createdAt: "1", paidAt: "1" }).execute();
  reply = says({ options: ["a"] });
  const many = await Promise.all(Array.from({ length: 13 }, () => call(write))); assert.equal(many.filter((x) => x.status === 200).length, 10);
});

test("the AI is off on a live site without a key, and free on this computer", async () => {
  const { provider } = await import("../src/lib/server/ai"), env = process.env as Record<string, string>;
  const was = env.NODE_ENV; env.GROQ_API_KEY = "";
  env.NODE_ENV = "production"; assert.equal(provider(), null); env.NODE_ENV = "development"; assert.equal(provider(), "local");
  env.GROQ_API_KEY = "x"; assert.equal(provider(), "groq"); env.AI_PROVIDER = "claude"; assert.equal(provider(), "claude"); env.AI_PROVIDER = ""; if (was) env.NODE_ENV = was;
});

test("numbers the person gave are kept, others become blanks", async () => {
  const { onlyKnownNumbers: f, onlyKnown } = await import("../src/lib/server/ai");
  const said = "load time from 4.1s to 1.3s, 2nd prize, 12%. two people, 10k users";
  for (const ok of ["Cut load time from 4.1s to 1.3s", "Won 2nd prize", "Reduced failures by 12%", "Worked with 2 people", "Used HTML5, S3 and B2B tools", "Reached 10k users."]) assert.equal(f(ok, said), ok);
  assert.equal(f("Saved 40ms, 5x faster, 1,200 users and 9.5%", said), "Saved [number]ms, [number]x faster, [number] users and [number]%");
  const none = { name: "", jobTitle: "", email: "", phone: "", location: "", linkedin: "", github: "", website: "", summary: "", projects: [{ name: "Cricket score app", technologies: "React, MySQL", link: "", points: [] }], skills: [], certifications: [], languages: [] };
  const d = onlyKnown({ ...none, experience: [{ title: "intern", organisation: "Acme", location: "", start: "June 2025", end: "Present", points: [] }], education: [{ degree: "B.E.", field: "", school: "Pune", start: "", end: "", points: [] }] }, "BE student in Pune, intern at Acme in June 2025. Made a cricket score app in React. Know MySQL");
  assert.equal(d.projects[0].technologies, "React");
  assert.deepEqual([d.experience[0].title, d.experience[0].start, d.experience[0].end, d.education[0].degree, d.education[0].school], ["Intern", "Jun 2025", "", "B.E.", ""]);
});
