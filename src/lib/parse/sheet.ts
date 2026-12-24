import * as XLSX from "xlsx";
import { emptyBasics, newSection, SECTION_META, type Basics, type Item, type ResumeData, type SectionType } from "../types";
import { headingType, structureResume } from "./structure";

const COLUMNS: [keyof Omit<Item, "id">, RegExp][] = [
  ["title", /^(title|job title|role|position|degree|course|project( name)?|certificate|certification|language|group|category|name|heading)$/],
  ["subtitle", /^(company|employer|organi[sz]ation|school|university|college|institution|issued by|issuer|level|proficiency|tech(nologies)?|subheading)$/],
  ["field", /^(field( of study)?|subject|major|branch)$/],
  ["location", /^(location|city|place)$/],
  ["start", /^(start( date)?|from|date)$/],
  ["end", /^(end( date)?|to|until|year)$/],
  ["url", /^(link|url|website)$/],
  ["text", /^(details|description|points|highlights|responsibilities|achievements|skills?|text|summary|notes)$/],
];
const BASICS: [keyof Basics, RegExp][] = [
  ["name", /^(full )?name$/], ["title", /^(title|job title|headline|role)$/], ["email", /^e-?mail/], ["phone", /^(phone|mobile|tel)/],
  ["location", /^(location|address|city)/], ["website", /^(website|portfolio)/], ["linkedin", /^linkedin/], ["github", /^github/],
];
const norm = (s: string) => s.toLowerCase().replace(/[:*]/g, "").trim();
const rowsOf = (ws: XLSX.WorkSheet) => XLSX.utils.sheet_to_json<string[]>(ws, { header: 1, raw: false, defval: "", blankrows: false }).map((r) => r.map((c) => String(c).trim())).filter((r) => r.some(Boolean));

export function parseWorkbook(file: Uint8Array | string): ResumeData {
  const wb = XLSX.read(file, { type: typeof file === "string" ? "string" : "array", cellDates: true, sheetRows: 2000 });
  const basics = emptyBasics();
  const sections: ResumeData["sections"] = [];
  const loose: string[] = [];
  for (const name of wb.SheetNames) {
    const rows = rowsOf(wb.Sheets[name]);
    if (!rows.length) continue;
    // Label / value sheet: Name | Ananya Rao
    const pairs = rows.map((r) => [BASICS.find(([, re]) => re.test(norm(r[0] ?? "")))?.[0], r[1] ?? ""] as const).filter(([k, v]) => k && v);
    if (pairs.length >= 2) {
      for (const [k, v] of pairs) if (k) basics[k] ||= v;
      const sum = rows.find((r) => /^(summary|profile|objective|about)/.test(norm(r[0] ?? "")))?.[1];
      if (sum) sections.push(newSection("summary", [{ text: sum }]));
      continue;
    }
    const map = rows[0].map((h) => COLUMNS.find(([, re]) => re.test(norm(h)))?.[0]);
    const type: SectionType | null = headingType(name);
    if (map.filter(Boolean).length >= 2 || (type && map.some(Boolean) && rows.length > 1)) {
      const items = rows.slice(1).map((r) => {
        const it: Partial<Item> = {};
        map.forEach((k, i) => { if (k && r[i]) it[k] = it[k] ? `${it[k]}\n${r[i]}` : r[i]; });
        return it;
      }).filter((it) => it.title || it.text);
      if (items.length) sections.push(newSection(type ?? "custom", items, type && type !== "custom" ? SECTION_META[type].title : name));
      continue;
    }
    if (type) loose.push(name);
    loose.push(...rows.map((r) => r.filter(Boolean).join("\t")));
  }
  if (!sections.length && !basics.name) return structureResume(loose.join("\n"));
  if (loose.length) { const extra = structureResume(loose.join("\n")); sections.push(...extra.sections); }
  return { basics, sections };
}

/** A workbook in the shape parseWorkbook reads best. */
export function templateWorkbook(): Uint8Array {
  const wb = XLSX.utils.book_new();
  const add = (n: string, rows: string[][], widths: number[]) => {
    const ws = XLSX.utils.aoa_to_sheet(rows); ws["!cols"] = widths.map((wch) => ({ wch })); XLSX.utils.book_append_sheet(wb, ws, n);
  };
  add("Basics", [["Name", "Your Name"], ["Title", "Computer Science Student"], ["Email", "you@example.com"], ["Phone", ""], ["Location", ""], ["LinkedIn", ""], ["GitHub", ""], ["Website", ""], ["Summary", "Two or three sentences about you."]], [14, 60]);
  add("Experience", [["Job title", "Company", "Location", "Start", "End", "Details"], ["Web Intern", "Company name", "Remote", "May 2026", "Jul 2026", "One point per line\nPress Alt+Enter for a new line"]], [24, 24, 16, 12, 12, 60]);
  add("Education", [["Degree", "Field of study", "School", "Location", "Start", "End", "Details"], ["B.Tech", "Computer Science", "College name", "", "2023", "2027", ""]], [18, 24, 28, 16, 12, 12, 40]);
  add("Projects", [["Project", "Technologies", "Link", "Details"], ["Project name", "React, Firebase", "", "What it does"]], [24, 28, 30, 60]);
  add("Skills", [["Group", "Skills"], ["Programming", "Python, Java"]], [20, 60]);
  return new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer);
}
