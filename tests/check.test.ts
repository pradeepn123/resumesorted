import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Document, Header, Packer, Paragraph, Table, TableCell, TableRow } from "docx";
import { fixText, marksFor, monthOf, readOut, review } from "../src/lib/check";
import { readFile } from "../src/lib/parse/extract";
import { structureResume } from "../src/lib/parse/structure";
import { realIssues } from "../src/lib/server/ai";
import { opensWithAction } from "../src/lib/verbs";

const BAD = `Ravi Kumar
Developer
ravi@example.com

Experience
Developer, Acme, Jan 2019 - Feb 2020
- Responsible for the the billing page
- I recieved 3 awards for javascript work.
Tester, Beta, 03/2021 - Present
- Built reports for the manger
- Built charts, see github.com/ravi
- Built a tool

Education
B.Tech, Pune University, 2015 - 2019

Skills
Java, SQL`;
const bad = () => structureResume(BAD), ids = (d = bad()) => review(d).checks.filter((c) => !c.ok).map((c) => c.id);

test("mistakes are found, with the text at fault", () => {
  const r = review(bad()), by = (id: string) => r.checks.find((c) => c.id === id)!, no = ids();
  for (const id of ["contact", "datestyle", "weak", "repeat", "stops", "first", "spelling", "names", "order", "skills"]) assert.ok(no.includes(id), id);
  assert.deepEqual(by("spelling").found!.map((f) => [f.text, f.fix]), [["the the", "the"], ["recieved", "received"], ["manger", "manager"]]);
  assert.deepEqual(by("names").found!.map((f) => f.fix), ["JavaScript"]); // not the one inside the web address
  assert.ok(r.notes.some((n) => n.id === "gaps"));
  assert.ok(r.score < 70 && r.score > 0 && r.readable < 100);
});
test("one click puts a finding right, and only that", () => {
  let d = bad();
  for (const id of ["spelling", "names", "stops"]) for (const f of review(d).checks.find((c) => c.id === id)!.found!) d = fixText(d, f.text, f.fix!);
  const no = ids(d); for (const id of ["spelling", "names", "stops"]) assert.ok(!no.includes(id), id);
  const text = JSON.stringify(d); assert.match(text, /github\.com\/ravi/); assert.match(text, /3 awards for JavaScript work/);
  assert.match(JSON.stringify(fixText(bad(), "a tool", "$& a tracker")), /Built \$& a tracker/);
  const same = bad(); assert.deepEqual(fixText(same, "uilt", "x"), same);
});
test("points without a bullet character are not taken for job titles", () => {
  const d = structureResume("Ravi\nravi@example.com\n\nExperience\nDeveloper, Acme, Jan 2022 - Present\nResponsible for the billing page.\nWorked on bugs with the testing team\n\nEducation\nB.Tech, Pune University, 2016 - 2020");
  const jobs = d.sections.find((s) => s.type === "experience")!.items; assert.equal(jobs.length, 1); assert.equal(jobs[0].text.split("\n").length, 2);
});
test("dates and verbs", () => {
  assert.equal(monthOf("Mar 2023"), 2023 * 12 + 2); assert.equal(monthOf("03/2023"), 2023 * 12 + 2); assert.equal(monthOf("2023", true), 2023 * 12 + 11); assert.equal(monthOf("soon"), null);
  for (const v of ["Negotiated a deal", "Ran tests", "Lead a team"]) assert.ok(opensWithAction(v)); for (const v of ["Experienced developer", "Responsible for x", "Team of three"]) assert.ok(!opensWithAction(v));
  assert.equal(readOut(bad(), new Date(2021, 11, 1)).find(([k]) => k === "Time in jobs")![1], "about 2 years");
});
test("the layout of a PDF is inspected and problems are placed on the page", async () => {
  const { data, facts } = await readFile("dispatch.pdf", new Uint8Array(readFileSync("tests/fixtures/dispatch.pdf")));
  assert.equal(facts.pageCount, 1); assert.ok(facts.columns && facts.pages[0].lines.length > 40);
  const c = review(data, { file: facts }).checks.find((x) => x.id === "columns")!, [m] = marksFor(c, facts);
  assert.ok(!c.ok && m.page === 0 && m.x > 180 && m.x < 220);
  const plain = await readFile("margin.pdf", new Uint8Array(readFileSync("tests/fixtures/margin.pdf")));
  assert.ok(review(plain.data, { file: plain.facts }).checks.filter((x) => x.group === "layout").every((x) => x.ok));
});
test("tables and header text in a Word file are reported", async () => {
  const buf = await Packer.toBuffer(new Document({ sections: [{ headers: { default: new Header({ children: [new Paragraph("ravi@example.com")] }) }, children: [...BAD.split("\n").map((t) => new Paragraph(t)), new Table({ rows: [new TableRow({ children: [new TableCell({ children: [new Paragraph("Java")] })] })] })] }] }));
  const { data, facts } = await readFile("a.docx", new Uint8Array(buf)), r = review(data, { file: facts }), no = r.checks.filter((c) => !c.ok).map((c) => c.id);
  assert.equal(facts.tables, 1); assert.ok(no.includes("tables") && no.includes("margin"));
});
test("AI findings must quote the resume and add no figures", () => {
  const x = (quote: string, fix: string) => ({ quote, fix, kind: "weak" as const, problem: "p" });
  assert.deepEqual(realIssues([x("not there", "a"), x("same", "same"), x("Built it", "Built it for 500 users"), x("Built it", "again")], "same\nBuilt it").map((i) => i.fix), ["Built it for [number] users"]);
});
