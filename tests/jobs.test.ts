import assert from "node:assert/strict";
import { test } from "node:test";
import { type Job, NO_SEARCH, rank, searchFrom, skillsIn, yearsAsked } from "../src/lib/jobs";
import { developerSample } from "../src/lib/sample";
import { emptyBasics, newSection } from "../src/lib/types";

process.env.ADZUNA_APP_ID = "id"; process.env.ADZUNA_APP_KEY = "secret-key";
const job = (p: Partial<Job>): Job => ({ id: "1", title: "Sales Manager", company: "A", place: "Pune", posted: "2026-12-20T00:00:00Z", pay: "", text: "", url: "https://www.adzuna.in/details/1", full: true, ...p });
const raw = (id: number, p = {}) => ({ id, title: `Job ${id}`, description: "Sell things", created: "2026-12-20T00:00:00Z", redirect_url: `https://www.adzuna.in/details/${id}`, company: { display_name: "A" }, location: { display_name: "Pune" }, ...p });

test("the search is filled from the resume, never from example text", () => {
  const now = new Date("2026-12-25"), d = { basics: { ...emptyBasics(), name: "Asha Rao", title: "Store Supervisor | Retail", location: "Pune, India" }, sections: [newSection("experience", [{ title: "Supervisor", subtitle: "Fresh Mart", start: "May 2021", end: "Present" }]), newSection("skills", [{ text: "Excel, Billing" }])] };
  assert.deepEqual(searchFrom(d, now), { title: "Store Supervisor", skills: "Excel, Billing", place: "Pune", years: "3" });
  assert.deepEqual(searchFrom(developerSample(), now), NO_SEARCH);
  assert.equal(searchFrom({ basics: emptyBasics(), sections: [newSection("education", [{ title: "B.Com" }])] }, now).years, "0");
});
test("years are read only when they are about experience", () => {
  assert.deepEqual(yearsAsked("Experience: 3–5 Years"), { min: 3, max: 5 }); assert.deepEqual(yearsAsked("4 to 7 yrs of experience"), { min: 4, max: 7 });
  assert.deepEqual(yearsAsked("at least 5 years of hands-on experience"), { min: 5, max: null }); assert.deepEqual(yearsAsked("Freshers can apply"), { min: 0, max: null });
  for (const t of ["A company trusted for 25 years", "2-year degree from a college", "Sales Manager"]) assert.equal(yearsAsked(t), null, t);
});
test("skills are matched as whole words", () => {
  const j = job({ text: "Excel and Node.js. We CRMs care about negotiation, C++ and going out" });
  assert.deepEqual(skillsIn(j, ["Excel", "Node.js", "CRM", "C++", "C", "R", "Go", "Negotiation"]), ["Excel", "Node.js", "C++", "Negotiation"]);
});
test("the best match comes first", () => {
  const s = { title: "Sales Manager", skills: "Excel, CRM", place: "", years: "3" }, now = Date.parse("2026-12-25");
  const out = rank([job({ id: "far", text: "Experience: 10-12 years. Excel, CRM" }), job({ id: "other", title: "Driver" }), job({ id: "best", text: "Excel and CRM. Experience: 3-5 years" }), job({ id: "plain" })], s, now);
  assert.deepEqual(out.map((f) => f.job.id), ["best", "plain", "far", "other"]); assert.ok(out[2].tooMuch && !out[0].tooMuch);
});
test("asking Adzuna: old city names, wider search, saved answers and errors", async (t) => {
  const { findJobs, JobsError, payOf, toJob, tooMany } = await import("../src/lib/server/jobs"); const calls: URL[] = []; let reply: (u: URL) => Response = () => Response.json({ results: [] });
  t.mock.method(globalThis, "fetch", async (u: string) => { const url = new URL(u); calls.push(url); return reply(url); }); t.mock.method(console, "error", () => {});
  reply = (u) => Response.json({ results: u.searchParams.get("what") === "sales manager" ? Array.from({ length: 9 }, (_, i) => raw(i + 1)) : [] });
  const wide = await findJobs("regional senior sales manager", "", "Gurugram", 1); assert.equal(wide.jobs.length, 9); assert.equal(wide.wider, true); assert.equal(calls[0].searchParams.get("where"), "Gurgaon"); assert.equal(calls[0].searchParams.get("max_days_old"), "30");
  const n = calls.length; await findJobs("Sales Manager", "", "gurugram", 1); await findJobs("sales manager", "", "Gurugram", 1); assert.equal(calls.length, n, "the same search is not asked twice");
  reply = () => Response.json({ results: [raw(1), raw(2, { title: "Job 1" }), raw(3, { redirect_url: "https://evil.example/x" }), raw(4, { redirect_url: "javascript:alert(1)" })] });
  assert.deepEqual((await findJobs("clerk", "", "Remote", 1)).jobs.map((j) => j.id), ["1"], "repeats and other sites are dropped"); assert.equal(calls.at(-1)!.searchParams.get("where"), null);
  reply = () => new Response("secret-key", { status: 429 }); await assert.rejects(findJobs("nurse", "", "", 1), (e) => e instanceof JobsError && e.status === 429 && !e.message.includes("secret"));
  assert.equal(payOf({ salary_min: 200000, salary_max: 300000 }), "₹2 to 3 lakh a year"); assert.equal(payOf({ salary_min: 250000, salary_max: 250000 }), "₹2.5 lakh a year"); assert.equal(payOf({ salary_min: 15000, salary_max: 20000 }), ""); assert.equal(payOf({ salary_min: 900000, salary_is_predicted: "1" }), "");
  assert.equal(toJob(raw(5, { title: "R&amp;D <b>Lead</b>" }))!.title, "R&D Lead");
  for (let i = 0; i < 30; i++) assert.equal(tooMany("x", 1000), false); assert.equal(tooMany("x", 1000), true); assert.equal(tooMany("x", 700_000), false);
});
