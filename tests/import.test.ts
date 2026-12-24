import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Document, Header, Packer, Paragraph } from "docx";
import { parseFile } from "../src/lib/parse/extract";
import { readLinkedIn } from "../src/lib/parse/linkedin";
import { structureResume } from "../src/lib/parse/structure";

const items = (d: Awaited<ReturnType<typeof parseFile>>, t: string) => d.sections.find((s) => s.type === t)?.items ?? [];
const TEXT = "José Núñez\njose@example.com\n\nExperience\nWeb Intern, Café Ltd, May 2023 - Jul 2023\n- Built the café menu\n\nSkills\nReact, SQL\n";

test("a LinkedIn profile keeps companies, titles and the whole link", async () => {
  const d = await parseFile("Profile.pdf", new Uint8Array(readFileSync(new URL("fixtures/linkedin.pdf", import.meta.url))));
  assert.equal(d.basics.name, "Meera Iyer"); assert.equal(d.basics.linkedin, "www.linkedin.com/in/meera-iyer-example"); assert.equal(d.basics.location, "Bengaluru, Karnataka, India");
  assert.deepEqual(items(d, "experience").map((i) => [i.title, i.subtitle, i.start, i.end]), [["Senior Software Engineer", "Northwind Logistics", "March 2022", "Present"], ["Software Engineer", "Contoso Retail", "June 2020", "February 2022"], ["Software Engineer Intern", "Contoso Retail", "January 2019", "May 2020"]]);
  const [study] = items(d, "education"); assert.deepEqual([study.title, study.field, study.subtitle, study.end], ["Bachelor of Engineering - BE", "Computer Science", "State Institute of Technology", "2019"]);
  assert.equal(items(d, "skills")[0].text, "React.js, Node.js, System Design"); assert.ok(!JSON.stringify(d).includes("Page 1"));
});
test("a new company after several jobs at one company starts afresh", () => {
  const d = readLinkedIn("A B\nExperience\nOne\n2 years\nLead\nJanuary 2023 - December 2023 (1 year)\nEngineer\nJanuary 2022 - December 2022 (1 year)\nWrote code.\nTwo\nIntern\nMay 2021 - June 2021 (2 months)\nEducation\nX College\nBSc, Physics · (2018 - 2021)\nContact\nwww.linkedin.com/in/ab (LinkedIn)")!;
  assert.deepEqual(items(d, "experience").map((i) => [i.title, i.subtitle, i.text]), [["Lead", "One", ""], ["Engineer", "One", "Wrote code."], ["Intern", "Two", ""]]);
});
test("contact details in a Word header are read", async () => {
  const buf = await Packer.toBuffer(new Document({ sections: [{ headers: { default: new Header({ children: [new Paragraph("Arjun Mehta"), new Paragraph("arjun@example.com | +91 98765 43210 | Pune, India")] }) }, children: ["Experience", "Developer, Acme", "Jan 2020 - Present"].map((t) => new Paragraph(t)) }] }));
  const { basics: b } = await parseFile("a.docx", new Uint8Array(buf));
  assert.deepEqual([b.name, b.email, b.phone, b.location], ["Arjun Mehta", "arjun@example.com", "+91 98765 43210", "Pune, India"]);
});
test("years are not taken for a phone number", () => assert.equal(structureResume("Education\nB.Tech, Some University, 2016 - 2020").basics.phone, ""));
test("accents survive however the file was saved", async () => {
  for (const buf of [Buffer.from(TEXT), Buffer.from(TEXT, "latin1"), Buffer.from(`\ufeff${TEXT}`, "utf16le")]) {
    const d = await parseFile("a.txt", new Uint8Array(buf)); assert.equal(d.basics.name, "José Núñez"); assert.equal(items(d, "experience")[0].subtitle, "Café Ltd");
  }
  assert.equal((await parseFile("a.csv", new TextEncoder().encode("Name,José Núñez\nEmail,jose@example.com\n"))).basics.name, "José Núñez");
});
test("markdown symbols are taken away", async () => {
  const d = await parseFile("a.md", new TextEncoder().encode("# Jane Doe\n**Backend Developer**\njane@example.com | [GitHub](https://github.com/jane)\n\n## Experience\n### Engineer, Acme\n*Jan 2020 - Present*\n- Built **fast** APIs with snake_case_names\n"));
  assert.equal(d.basics.name, "Jane Doe"); assert.equal(d.basics.title, "Backend Developer"); assert.equal(d.basics.github, "github.com/jane"); assert.equal(items(d, "summary").length, 0);
  assert.deepEqual([items(d, "experience")[0].title, items(d, "experience")[0].text], ["Engineer", "Built fast APIs with snake_case_names"]);
});
