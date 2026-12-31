import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { matchJob, runChecks } from "../src/lib/check";
import { toDocx } from "../src/lib/docx-export";
import { paginate } from "../src/lib/paginate";
import { ImportError, parseFile } from "../src/lib/parse/extract";
import { templateWorkbook } from "../src/lib/parse/sheet";
import { headingType, structureResume, takeDates } from "../src/lib/parse/structure";
import { readDate } from "../src/components/builder/DateField";
import { safeNext } from "../src/lib/auth-client";
import { resumeSchema } from "../src/lib/schema";
import { planSync } from "../src/lib/sync-plan";
import { isRealName, sameName } from "../src/lib/names";
import { alignOf, dropAt, nudge, setAlign } from "../src/lib/arrange";
import { accessTo, mayDownload, type Access, lasts, PLANS } from "../src/lib/plans";
import { isCode, priceWith, rupees } from "../src/lib/rewards";
import { claim } from "../src/lib/server/db";
import { signed } from "../src/lib/server/pay";
import { blankResume, cleared, developerSample, exampleParts, leftovers, untouched } from "../src/lib/sample";
import { designFor, FONTS, TEMPLATES } from "../src/lib/templates";
import { moveBefore, shift, write } from "../src/lib/edit-text";
import { useResumes } from "../src/lib/store";
import { safeUrl } from "../src/lib/types";

const resume = (data = developerSample()) => ({ id: "x", name: "x", updatedAt: 0, design: designFor("ledger"), data });
const sec = (d: { sections: { type: string; items: any[] }[] }, t: string) => d.sections.find((s) => s.type === t)!;

test("dates", () => {
  assert.deepEqual(takeDates("Engineer, Mar 2023 – Present"), { rest: "Engineer", start: "Mar 2023", end: "Present" });
  assert.deepEqual(takeDates("SENIOR ENGINEER, 12/2019 - 07/2024"), { rest: "SENIOR ENGINEER", start: "12/2019", end: "07/2024" });
  assert.equal(takeDates("Led a team of 3"), null);
});
test("headings", () => {
  assert.equal(headingType("PROFESSIONAL SUMMARY"), "summary");
  assert.equal(headingType("Core Technical Skills:"), "skills");
  assert.equal(headingType("Led projects."), null);
});
test("plain text resume", () => {
  const d = structureResume(`ASHA VERMA\nFrontend Developer\nPune, India | asha@example.com | +91 98555 01234 | github.com/asha\n\nSUMMARY\nBuilds fast websites.\n\nEXPERIENCE\nFrontend Developer, Acme Corp\nJan 2021 - Present\n• Built the store front end in React\nand tested it on phones\n• Cut load time by 40%\nIntern | Beta Ltd | Jun 2020 - Dec 2020\n- Fixed 30 bugs\n\nEDUCATION\nB.Sc Computer Science\nPune University\n2017 - 2020\n\nSKILLS\nLanguages: JavaScript, Python\nReact, CSS`);
  assert.equal(d.basics.name, "Asha Verma"); assert.equal(d.basics.title, "Frontend Developer"); assert.equal(d.basics.location, "Pune, India");
  assert.equal(d.basics.email, "asha@example.com"); assert.equal(d.basics.phone, "+91 98555 01234"); assert.equal(d.basics.github, "github.com/asha");
  const x = sec(d, "experience").items;
  assert.equal(x.length, 2); assert.equal(x[0].subtitle, "Acme Corp"); assert.equal(x[0].start, "Jan 2021");
  assert.equal(x[0].text, "Built the store front end in React and tested it on phones\nCut load time by 40%");
  assert.equal(x[1].title, "Intern"); assert.equal(x[1].subtitle, "Beta Ltd");
  assert.equal(sec(d, "education").items[0].subtitle, "Pune University");
  assert.equal(sec(d, "skills").items.length, 2);
});
test("Word export imports back", async () => {
  const d = await parseFile("r.docx", new Uint8Array(await (await toDocx(resume())).arrayBuffer()));
  assert.equal(d.basics.name, "Ananya Rao"); assert.equal(d.basics.email, "ananya@example.com");
  const x = sec(d, "experience").items;
  assert.equal(x.length, 2); assert.equal(x[0].title, "Senior Software Engineer"); assert.equal(x[0].text.split("\n").length, 3);
  assert.equal(sec(d, "skills").items.length, 3);
});
test("Excel template imports", async () => {
  const d = await parseFile("r.xlsx", templateWorkbook());
  assert.equal(d.basics.email, "you@example.com");
  assert.equal(sec(d, "experience").items[0].subtitle, "Company name");
  assert.equal(sec(d, "experience").items[0].text.split("\n").length, 2);
  assert.equal(sec(d, "skills").items[0].text, "Python, Java");
});
test("bad files give a clear error", async () => {
  const junk = new TextEncoder().encode("not really a file of this type");
  for (const n of ["a.pdf", "a.docx", "a.doc", "a.png"]) await assert.rejects(parseFile(n, junk), ImportError, n);
  await assert.rejects(parseFile("a.pdf", new Uint8Array()), ImportError);
});
test("pages keep headings with their text", () => {
  const b = (key: string, height: number, keep = false) => ({ key, height, keep });
  assert.deepEqual(paginate([b("a", 80), b("h", 10, true), b("b", 20)], 100, 100), [["a"], ["h", "b"]]);
  assert.deepEqual(paginate([b("a", 500)], 100, 100), [["a"]]);
});
test("checks, job match and links", () => {
  assert.ok(runChecks(resume()).score >= 90);
  assert.ok(runChecks(resume(blankResume())).score <= 10);
  const m = matchJob(developerSample(), "We need React and Kubernetes. React and Kubernetes daily. PostgreSQL.");
  assert.ok(m.found.includes("react") && m.missing.includes("kubernetes"));
  assert.equal(safeUrl("javascript:alert(1)"), undefined); assert.equal(safeUrl("github.com/x"), "https://github.com/x");
});
const fixture = async (n: string) => parseFile(n, new Uint8Array(readFileSync(new URL(`./fixtures/${n}`, import.meta.url))));
for (const n of ["dispatch.pdf", "masthead.pdf", "margin.pdf", "route.pdf"]) test(`exported PDF imports back: ${n}`, async () => {
  const d = await fixture(n), x = sec(d, "experience").items;
  assert.equal(d.basics.name, "Ananya Rao"); assert.equal(d.basics.title, "Full-Stack Developer");
  assert.deepEqual(x.map((i) => [i.title, i.subtitle, i.start, i.text.split("\n").length]), [["Senior Software Engineer", "Northwind Logistics", "Mar 2023", 3], ["Frontend Developer", "Contoso Retail", "Jun 2020", 3]]);
  assert.match(sec(d, "skills").items.map((i) => i.text).join(), /PostgreSQL/); assert.equal(sec(d, "languages").items.length, 3);
});
test("PDF with margin headings and drawn bullets", async () => {
  const d = await fixture("margin-headings.pdf"), x = sec(d, "experience").items;
  assert.equal(d.basics.name, "Kiran Patil"); assert.equal(d.basics.location, "Bengaluru");
  assert.deepEqual(x.map((i) => [i.title, i.subtitle, i.text.split("\n").length]), [["SENIOR FRONT-END ENGINEER", "Example Trade", 2], ["WEB DEVELOPER", "Sample Works", 1]]);
});
test("legacy .doc", async () => { assert.equal(sec(await fixture("legacy.doc"), "experience").items.length, 2); });

test("sync plan", () => {
  const r = (updatedAt: number) => ({ updatedAt }) as never, m = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, r(v)]));
  assert.deepEqual(planSync(m({ guest: 5, newer: 9, older: 1, same: 3, goneThere: 4, editedAfter: 8 }), m({ newer: 2, older: 7, same: 3, other: 6, goneHere: 5 }), { goneThere: 4, goneHere: 5, editedAfter: 6 }),
    { put: ["guest", "newer", "editedAfter"], take: ["older", "other"], drop: ["goneThere"], del: ["goneHere"] });
});
test("saved resumes are validated", () => {
  const ok = { ...resume(), updatedAt: 1 };
  assert.ok(resumeSchema.safeParse(ok).success);
  assert.ok(!resumeSchema.safeParse({ ...ok, design: { ...ok.design, accent: "red;}" } }).success);
  assert.ok(!resumeSchema.safeParse({ ...ok, data: { ...ok.data, basics: { ...ok.data.basics, photo: "https://x.example/a.png" } } }).success);
});
test("dates and links after login", () => {
  assert.deepEqual(readDate("03/2023"), { m: "Mar", y: "2023" }); assert.deepEqual(readDate("2020"), { m: "", y: "2020" }); assert.equal(readDate("Summer 2020"), null);
  assert.equal(safeNext("/builder/ab1"), "/builder/ab1"); assert.equal(safeNext("//evil.example"), "/dashboard"); assert.equal(safeNext("https://evil.example"), "/dashboard");
});
test("education keeps the field of study apart", () => {
  const e = structureResume("Asha\n\nEducation\nB.E., Computer Science, 2016 - 2020\nState University").sections[0].items[0];
  assert.deepEqual([e.title, e.field, e.subtitle], ["B.E.", "Computer Science", "State University"]);
});

test("example text is noticed and can be cleared", () => {
  const d = developerSample(); assert.ok(exampleParts(d).has("basics") && exampleParts(d).size >= 5);
  assert.equal(exampleParts(cleared(d)).size, 0); assert.equal(cleared(d).sections.length, d.sections.length);
});
test("what a payment unlocks", () => {
  const day = 86_400_000, one = [{ orderId: "s", plan: "single", resumeId: "a", paidAt: 0 }], pass = (orderId: string, paidAt = 0) => ({ orderId, plan: "pass", resumeId: null, paidAt });
  const use = (orderId: string, resumeId: string, template: string) => ({ orderId, resumeId, template }), can = (a: Access, t = "horizon") => mayDownload(a, t);
  assert.deepEqual([PLANS.single.price, PLANS.pass.price, PLANS.single.templates, PLANS.pass.templates, lasts("single"), lasts("pass")], [29, 119, 1, 5, "1 week", "30 days"]);
  // One template: any may be chosen until the first download, then only that one.
  assert.ok(can(accessTo(one, [], "a", 7 * day - 1)) && can(accessTo(one, [], "a", 1), "atlas")); assert.ok(!can(accessTo(one, [], "b", 1)), "not for another resume");
  const got = accessTo(one, [use("s", "a", "horizon")], "a", 1);
  assert.deepEqual(got.templates, { horizon: 7 * day }); assert.ok(can(got)); assert.ok(!can(got, "atlas"), "a second template is refused"); assert.equal(got.pass, null);
  const over = accessTo(one, [use("s", "a", "horizon")], "a", 7 * day); assert.ok(!can(over) && over.ended && !Object.keys(over.templates).length, "it lasts a week, then any template can be chosen again"); assert.ok(!accessTo(one, [], "b", 8 * day).ended);
  assert.ok(can(accessTo([...one, { ...one[0], orderId: "s2", paidAt: 1 }], [use("s", "a", "horizon")], "a", 2), "atlas"), "paying again adds another template");
  assert.deepEqual(accessTo(one, [], "b", 1).covered, { a: 7 * day }, "the other resume knows what the plan covers");
  // Five templates, for one resume or several.
  assert.ok(can(accessTo([pass("p")], [], "b", 30 * day - 1))); assert.ok(!can(accessTo([pass("p")], [], "b", 30 * day)));
  const same = ["horizon", "atlas", "orbit", "metro", "studio"].map((t) => use("p", "a", t)), mixed = same.map((u, i) => ({ ...u, resumeId: `r${i}` }));
  assert.equal(accessTo([pass("p")], same.slice(1), "a", 1).pass!.left, 1); assert.ok(can(accessTo([pass("p")], same.slice(1), "a", 1), "quill"));
  const full = accessTo([pass("p")], same, "a", 1); assert.ok(can(full, "metro"), "one already counted stays free"); assert.ok(!can(full, "quill"), "number 6 is refused"); assert.equal(full.pass!.left, 0);
  assert.ok(!can(accessTo([pass("p")], same, "b", 1), "horizon"), "another resume in a used template counts too"); assert.ok(!can(accessTo([pass("p")], mixed, "r3", 1), "horizon"));
  assert.equal(accessTo([pass("q", 5), pass("p")], same, "new", 6).from, "q", "a second pass adds more"); assert.equal(accessTo([...one, pass("p")], [], "a", 1).from, "s", "the payment for this resume is used before the pass");
});
test("points take 1% off each, up to the limit", () => {
  assert.deepEqual(priceWith("single", 2), { used: 2, paise: 2842 }); assert.deepEqual(priceWith("pass", 500), { used: 20, paise: 9520 }); assert.deepEqual(priceWith("pass", -4), { used: 0, paise: 11900 });
  assert.equal(rupees(2842), "₹28.42"); assert.equal(rupees(2900), "₹29"); assert.equal(rupees(2610), "₹26.10");
  assert.ok(isCode("abcd2345")); assert.ok(!isCode("abcd2345; x")); assert.ok(!isCode(undefined));
});
test("payment signatures", () => {
  const good = createHmac("sha256", "k").update("order_1|pay_1").digest("hex");
  assert.ok(signed("order_1|pay_1", good, "k")); assert.ok(!signed("order_2|pay_1", good, "k")); assert.ok(!signed("order_1|pay_1", "", "k"));
  assert.ok(!signed("x", createHmac("sha256", "").update("x").digest("hex"), ""));
});

test("templates and photos", async () => {
  assert.equal(TEMPLATES.length, 20); assert.equal(new Set(TEMPLATES.map((t) => t.id)).size, 20);
  for (const t of TEMPLATES) {
    assert.ok(FONTS[t.font] && t.swatches.includes(t.accent), t.id); assert.equal(t.ats, t.layout === "single", t.id);
    assert.ok(resumeSchema.safeParse({ ...resume(), updatedAt: 1, design: { ...designFor(t.id), photo: "rounded" } }).success, t.id);
  }
  assert.ok(!resumeSchema.safeParse({ ...resume(), updatedAt: 1, design: { ...designFor("atlas"), photo: "star" } }).success);
  const jpg = `data:image/jpeg;base64,${readFileSync("public/examples/rohan.jpg").toString("base64")}`;
  const size = async (photo: string, shape?: "off") => { const r = resume(); r.data.basics.photo = photo; return (await toDocx({ ...r, design: { ...r.design, photo: shape } })).size; };
  const [none, sample, real, hidden] = [await size(""), await size("/examples/rohan.jpg"), await size(jpg), await size(jpg, "off")];
  assert.ok(real > none + 5000, "a real photo is in the Word file"); assert.ok(Math.abs(sample - none) < 200 && Math.abs(hidden - none) < 200, "example or hidden photos are not");
});

test("typing on the page", () => {
  const d = developerSample(), x = sec(d, "experience") as any, i = x.items[0], spot = { at: "item", section: x.id, id: i.id, key: "text" } as const;
  const text = (r: typeof d) => sec(r, "experience").items[0].text;
  const messy = { ...d, sections: d.sections.map((s) => (s.id === x.id ? { ...s, items: [{ ...i, text: "\n- one\n\n• two\nthree" }] } : s)) };
  assert.equal(text(write(messy, { ...spot, line: 1 }, "TWO")), "\n- one\n\nTWO\nthree");
  assert.equal(text(write(messy, { ...spot, line: 0 }, "")), "\n\n• two\nthree");
  assert.equal(write(d, { at: "basics", key: "name" }, "Me").basics.name, "Me");
  assert.equal(write(d, { at: "section", id: x.id }, ""), d);
});
test("moving sections", () => {
  const d = developerSample(), ids = (r?: typeof d) => r?.sections.map((s) => s.type).join(" "), id = (t: string) => (sec(d, t) as any).id;
  assert.equal(shift(d, id("summary"), -1, false), undefined);
  assert.ok(ids(shift(d, id("projects"), -1, false))!.startsWith("summary projects experience"));
  const two = shift(d, id("projects"), 1, true)!.sections.map((s) => s.type); assert.ok(two.indexOf("education") < two.indexOf("projects"), "jumps over skills, which sit in the side column");
});
test("undo covers words and design", () => {
  const s = useResumes.getState(), id = s.create({ data: developerSample(), template: "atlas" }), now = () => useResumes.getState().resumes[id];
  s.edit(id, (d) => write(d, { at: "basics", key: "name" }, "Me")); s.setDesign(id, { accent: "#000000" });
  s.undo(id); assert.equal(now().design.accent, designFor("atlas").accent); assert.equal(now().data.basics.name, "Me");
  s.undo(id); assert.equal(now().data.basics.name, "Ananya Rao");
  s.redo(id); s.redo(id); assert.equal(now().design.accent, "#000000"); assert.equal(now().data.basics.name, "Me");
});

test("each change made on the page is its own undo step", () => {
  const s = useResumes.getState(), id = s.create({ data: developerSample() }), name = () => useResumes.getState().resumes[id].data.basics.name;
  const put = (n: string, own?: boolean) => s.edit(id, (d) => ({ ...d, basics: { ...d.basics, name: n } }), own);
  put("One", true); put("Two", true); put("Three");
  s.undo(id); assert.equal(name(), "Two");
  s.undo(id); assert.equal(name(), "One");
});

test("only one server at a time may use the local database files", async () => {
  const dir = `${mkdtempSync(`${tmpdir()}/resumesorted-`)}/db`, lock = `${dir}.lock`;
  writeFileSync(lock, String(process.ppid)); await assert.rejects(claim(dir, 200), /Another copy/);
  writeFileSync(lock, "99999999"); await claim(dir, 200); assert.equal(readFileSync(lock, "utf8"), String(process.pid));
  await claim(dir, 200);
});

test("clearing example text keeps what the person wrote", () => {
  const d = developerSample(), jobs = d.sections.find((s) => s.type === "experience")!;
  assert.deepEqual(leftovers(d, ["basics"]), []);
  Object.assign(d.basics, { name: "Priya Nair", email: "priya@example.org", phone: "123", title: "Tester" }); jobs.items[0].title = "Tester";
  assert.deepEqual(leftovers(d, ["basics"]), ["LinkedIn", "GitHub", "website", "photo"]); assert.deepEqual(leftovers(d, [jobs.id]), ["Frontend Developer"]);
  const one = cleared(d, [jobs.id]); assert.equal(one.sections.find((s) => s.id === jobs.id)!.items.length, 1); assert.equal(one.basics.github, d.basics.github, "other parts stay");
  const all = cleared(d); assert.equal(all.basics.name, "Priya Nair"); assert.equal(all.basics.title, "Tester"); assert.equal(all.basics.linkedin, ""); assert.equal(all.basics.photo, "");
  assert.equal(all.sections.find((s) => s.id === jobs.id)!.items[0].title, "Tester"); assert.equal(untouched(all).size, 0);
});

test("a fixed name takes small corrections but not another person", () => {
  for (const [a, b] of [["Rahul Sharma", "Rahul Sharma"], ["Rahul Sharma", "RAHUL  SHARMA."], ["Rahul Sharma", "Sharma, Rahul"], ["Rahul Shrama", "Rahul Sharma"], ["Rahul Sharma", "Rahul Kumar Sharma"], ["Rahul Kumar Sharma", "Rahul Sharma"], ["Priya", "Priya Nair"], ["José Núñez", "Jose Nunez"], ["प्रिया शर्मा", "प्रिया शर्मा"], ["", "Anyone"]])
    assert.ok(sameName(a, b), `${a} -> ${b}`);
  for (const [a, b] of [["Rahul Sharma", "Vikram Singh"], ["Rahul Sharma", "Neha Sharma"], ["Rahul Sharma", "Rahul Verma"], ["Rahul Sharma", "Rahul"], ["Rahul Sharma", ""], ["Priya", "Neha"], ["प्रिया शर्मा", "नेहा वर्मा"]])
    assert.ok(!sameName(a, b), `${a} -> ${b}`);
  assert.ok(isRealName("Rahul Sharma")); assert.ok(!isRealName("  ")); assert.ok(!isRealName(developerSample().basics.name), "an example name is never fixed");
});

test("the photo, name and sections can be moved, saved and exported", async () => {
  const d = designFor("horizon"); assert.equal(alignOf(d, "photo"), "left");
  const mid = { ...d, ...setAlign(d, "photo", "center") }; assert.equal(alignOf(mid, "text"), "center", "the name joins a centred photo");
  const below = { ...mid, ...nudge(mid, "photo", 8, true) }; assert.ok(below.photoAt!.below, "stacked, they trade places"); assert.equal(nudge(below, "photo", 8, true), undefined); assert.ok(!{ ...below, ...nudge(below, "text", 8, true) }.photoAt!.below);
  assert.equal(nudge(d, "photo", 500, true)!.photoAt!.y, 24, "stays inside the header"); assert.equal(nudge({ ...d, ...nudge(d, "photo", 500, true) }, "photo", 8, true), undefined);
  assert.deepEqual(dropAt(designFor("ledger"), "photo", "right", 12.4, true).photoAt, { x: "right", y: 12 });
  const data = developerSample(), [a, b, c] = data.sections.map((s) => s.id);
  assert.deepEqual(moveBefore(data, c, a).sections.slice(0, 3).map((s) => s.id), [c, a, b]); assert.equal(moveBefore(data, a, null).sections.at(-1)!.id, a); assert.equal(moveBefore(data, a, "gone"), data);
  const r = { id: "r", name: "x", updatedAt: 1, data, design: { ...below, ...setAlign(below, a, "right") } }, saved = resumeSchema.parse(JSON.parse(JSON.stringify(r)));
  assert.deepEqual(saved.design, r.design, "nothing is lost when saving"); assert.ok(!resumeSchema.safeParse({ ...r, design: { ...d, align: { [a]: "up" } } }).success); assert.ok((await toDocx(saved)).size > 2000);
});
