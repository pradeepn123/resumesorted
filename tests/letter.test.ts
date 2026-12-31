import assert from "node:assert/strict";
import { test } from "node:test";
import { letterBlocks, letterLook, buildBlocks } from "../src/components/resume/blocks";
import { askSchema } from "../src/lib/ai";
import { fixText } from "../src/lib/check";
import { toDocx } from "../src/lib/docx-export";
import { greet, hasLetter, isExampleLetter, newLetter, paragraphs, SAMPLE_LETTERS, starter } from "../src/lib/letter";
import { cleared, SAMPLE_DATA, SAMPLES, type Who } from "../src/lib/sample";
import { resumeSchema } from "../src/lib/schema";
import { AiError, letterBody, prompt } from "../src/lib/server/ai";
import { designFor, TEMPLATES } from "../src/lib/templates";
import { BLANK, emptyBasics, newSection, normalise, type ResumeData } from "../src/lib/types";

const person = (): ResumeData => ({ basics: { ...emptyBasics(), name: "Asha Rao", title: "Store Supervisor" }, sections: [
  newSection("experience", [{ title: "Store Supervisor, Clothing", subtitle: "City Garments", start: "2021", end: "Present", text: "Led a team of six\nCut missing items by half\nResponsible for billing" }]),
  newSection("skills", [{ text: "Excel, Billing, Stock control, Tally" }]),
] });
const wrap = (data: ResumeData) => ({ id: "r1", name: "R", updatedAt: 1, design: designFor("lagoon"), data });

test("every example person has a letter, true to their resume", () => {
  for (const who of Object.keys(SAMPLES) as Who[]) {
    const l = SAMPLE_LETTERS[who], words = l.body.split(/\s+/).length, facts = JSON.stringify(SAMPLE_DATA[who]);
    assert.ok(isExampleLetter(l) && !BLANK.test(l.body), who); assert.ok(words >= 90 && words <= 250, `${who} ${words}`); assert.equal(l.greeting, greet(l.manager));
    for (const n of l.body.match(/\d[\d.,]*\d|\d/g) ?? []) assert.ok(facts.includes(n), `${who}: ${n} is not on the resume`);
    assert.ok(resumeSchema.safeParse(wrap({ ...SAMPLES[who](), letter: l })).success, who);
  }
  assert.ok(!isExampleLetter(undefined) && !isExampleLetter({ ...newLetter(person()), body: "I am applying." }));
});
test("a letter started without AI uses only the resume", () => {
  const d = person(), body = starter(d, { job: "Store Manager", company: "Tailwind Traders" });
  assert.match(body, /applying for the Store Manager position at Tailwind Traders\. I work as a Store Supervisor at City Garments\./);
  assert.match(body, /I led a team of six, and I cut missing items by half\./); assert.ok(!body.includes("esponsible")); assert.match(body, /Excel, Billing and Stock control/); assert.match(body, BLANK);
  const empty = starter({ basics: emptyBasics(), sections: [] }, { job: "", company: "" }); assert.match(empty, /\[job title\].*\[company\]/);
  for (const b of [...empty.matchAll(/\[[^\]]+\]/g), ...body.matchAll(/\[[^\]]+\]/g)]) assert.match(b[0], BLANK, "every blank is noticed by the reminder");
  assert.ok(!starter(SAMPLES.sales(), { job: "", company: "" }).includes("Northwind"), "example text is never used");
  assert.equal(newLetter(d, new Date(2026, 0, 5)).date, "5 January 2026"); assert.equal(newLetter(SAMPLES.sales()).job, "");
});
test("the letter stays with the resume", () => {
  const letter = { ...newLetter(person()), body: "Hello" }, d = { ...person(), letter };
  for (const kept of [normalise(d), cleared(d), fixText(d, "team", "crew")]) assert.deepEqual(kept.letter, letter);
  const parsed = resumeSchema.safeParse(wrap(d)); assert.ok(parsed.success && parsed.data.data.letter?.body === "Hello"); assert.ok(resumeSchema.safeParse(wrap(person())).success, "older resumes have none");
  assert.ok(!resumeSchema.safeParse(wrap({ ...d, letter: { ...letter, body: "x".repeat(12001) } })).success); assert.ok(hasLetter(d) && !hasLetter(person()) && !hasLetter({ ...d, letter: { ...letter, body: " \n" } }));
});
test("every template can draw a letter, and the resume is unchanged by it", () => {
  const data = { ...person(), letter: { ...newLetter(person()), company: "Tailwind Traders", body: "One\n\nTwo" } };
  for (const t of TEMPLATES) {
    const r = { ...wrap(data), design: designFor(t.id) }, { main, side } = letterBlocks(r, letterLook(t)), keys = main.map((b) => b.key);
    assert.deepEqual(keys.filter((k) => k.startsWith("letter-")), ["letter-date", "letter-to", "letter-job", "letter-greeting", "letter-body-0", "letter-body-1", "letter-closing"], t.id);
    assert.equal(side.length > 0, false, `${t.id}: no contact details here, so nothing at the side`); assert.ok(!buildBlocks(r, t).main.some((b) => b.key.startsWith("letter")), t.id);
  }
});
test("letters as Word files", async () => {
  const r = wrap({ ...person(), letter: { ...newLetter(person()), company: "Tailwind Traders", body: "One\n\nTwo" } }), [cv, l] = [await toDocx(r), await toDocx(r, true)];
  assert.ok(cv.size > 3000 && l.size > 3000 && cv.size !== l.size);
});
test("AI letters: the request, and cleaning the answer", () => {
  const ask = { task: "letter", mode: "new", role: "Store Manager", company: "Tailwind Traders", ask: "", text: "old", resume: "Led a team of 6", jobAd: "" } as const;
  assert.ok(askSchema.safeParse(ask).success); assert.ok(prompt(ask).includes("Tailwind Traders") && !prompt(ask).includes("current_letter")); assert.match(prompt({ ...ask, mode: "improve" }), /<current_letter>\nold/);
  const body = letterBody(["Dear Hiring Manager,", "I led a team of 6 and raised sales by 40%.", "- Thank you for your time.", "Yours sincerely,", "Sincerely, Asha"], "Led a team of 6");
  assert.deepEqual(paragraphs(body), ["I led a team of 6 and raised sales by [number]%.", "Thank you for your time."]);
  assert.equal(letterBody(["The [job title] job at [company]."], "", { role: "Store Manager", company: "" }), "The Store Manager job at [company].");
  assert.throws(() => letterBody(["Dear Sir,"], ""), AiError);
});
test("the AI is told to let the facts set the length, and to add nothing", () => {
  const ask = { task: "letter", role: "Baker", company: "Fabrikam", ask: "", text: "I baked bread.", resume: "", jobAd: "" } as const, fresh = prompt({ ...ask, mode: "new" }), better = prompt({ ...ask, mode: "improve" });
  for (const p of [fresh, better]) { assert.match(p, /The length follows the facts/); assert.match(p, /Do not add what the work involved/); assert.doesNotMatch(p, /130 to 220/); }
  assert.match(better, /against <current_letter>, <resume>/); assert.doesNotMatch(fresh, /against <current_letter>/);
});
test("each paragraph of an AI letter ends with a full stop", () => {
  assert.equal(letterBody(["I led a team", "I can join soon.", "May we talk?", "I like [why this company]"], ""), "I led a team.\n\nI can join soon.\n\nMay we talk?\n\nI like [why this company].");
});
