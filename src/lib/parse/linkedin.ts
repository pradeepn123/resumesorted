import { emptyBasics, newSection, type Item, type ResumeData } from "../types";

/** Reads the file LinkedIn makes with "Save to PDF". It always has the same layout, but unlike most resumes it puts the company above the job title. */
const MONTH = "(?:January|February|March|April|May|June|July|August|September|October|November|December)";
const WHEN = `(?:${MONTH} )?(?:19|20)\\d{2}`;
const DATES = new RegExp(`^(${WHEN})(?: - (${WHEN}|Present))?(?: \\(([^)]*(?:year|month|yr|mo)[^)]*)\\))?$`);
const LENGTH = /^(?:(\d+) years?)?\s*(?:(\d+) months?)?$/;
const STUDY_DATES = new RegExp(`\\s*·?\\s*\\((?:(${WHEN}) - )?(${WHEN}|Present)\\)$`);
const SCHOOL = /college|universit|institut|school|academy|polytechnic|vidyalaya/i;
const PLACE = /^\p{Lu}[\p{L}\s.'’()-]*(?:, \p{Lu}[\p{L}\s.'’()-]*){1,3}$/u;
const BULLET = /^[•●▪◦*-]\s*/;
const MAIN = ["Summary", "Experience", "Education"];
const SIDE = ["Contact", "Top Skills", "Languages", "Certifications", "Honors-Awards", "Publications", "Patents"];

export const isLinkedIn = (text: string) => /linkedin\.com\/in\//i.test(text.replace(/\s/g, "")) && /\(LinkedIn\)/.test(text) && /^Contact$/m.test(text) && /^(Experience|Education)$/m.test(text);

const months = (s: string) => { const m = LENGTH.exec(s.trim()); return m && (m[1] || m[2]) ? Number(m[1] ?? 0) * 12 + Number(m[2] ?? 0) : null; };
const isPlace = (s: string) => s.length < 70 && (PLACE.test(s) || /^(Remote|India)$/.test(s));

/** Puts lines that were wrapped to fit the page back together. */
function unwrap(lines: string[], wide: number): string[] {
  const out: string[] = [];
  let before = "";
  for (const l of lines) {
    const goesOn = out.length > 0 && !BULLET.test(l) && (/^[a-z(&]/.test(l) || (before.length > wide && !/[.!?:;]$/.test(before)));
    if (goesOn) out[out.length - 1] += ` ${l}`; else out.push(l.replace(BULLET, ""));
    before = l;
  }
  return out.filter(Boolean);
}
/** Sidebar entries wrap in a narrow column: an open bracket or a trailing joiner means there is more. */
function sidebar(lines: string[]): string[] {
  const out: string[] = [];
  for (const l of lines) {
    const last = out[out.length - 1] ?? "", open = last.split("(").length > last.split(")").length;
    if (out.length && (open || /[,&:–-]$/.test(last) || /^[a-z(]/.test(l))) out[out.length - 1] += ` ${l}`; else out.push(l);
  }
  return out;
}
function split(lines: string[], names: string[]) {
  const parts: Record<string, string[]> = { "": [] };
  let at = "";
  for (const l of lines) { if (names.includes(l) && !parts[l]) { at = l; parts[l] = []; } else parts[at].push(l); }
  return parts;
}

function jobs(lines: string[]): Partial<Item>[] | null {
  const dated = lines.flatMap((l, i) => (DATES.test(l) && i > 0 ? [i] : []));
  if (!dated.length) return null;
  // Several jobs at one company share a heading with the total time there. `left` is the part of it not yet used up.
  let company = "", left = 0;
  const heads = dated.map((at, n) => {
    const after = n ? dated[n - 1] + 1 : 0, long = months(DATES.exec(lines[at])![3] ?? "") ?? 0, above = at - 2;
    let from = at - 1;
    const total = above >= after ? months(lines[above]) : null;
    if (total !== null && above - 1 >= after) { company = lines[above - 1]; left = total; from = above - 1; }
    else if (above >= after && !(left > 1 && n > 0)) { company = lines[above]; left = 0; from = above; }
    left -= long;
    return { from, at, company, title: lines[at - 1] };
  });
  return heads.map((h, n) => {
    const [, start, end] = DATES.exec(lines[h.at])!, body = lines.slice(h.at + 1, heads[n + 1]?.from ?? lines.length);
    const location = body[0] && isPlace(body[0]) ? body.shift()! : "";
    return { title: h.title, subtitle: h.company, location, start: end ? start : "", end: end ?? start, text: unwrap(body, 70).join("\n") };
  });
}
function studies(lines: string[]): Partial<Item>[] {
  const out: Partial<Item>[] = [];
  let open: string[] = [];
  const close = (start = "", end = "") => {
    if (!open.length) return;
    const [school, ...rest] = open, [degree, ...field] = rest.join(" ").split(/,\s+/);
    out.push({ title: degree || school, subtitle: degree ? school : "", field: field.join(", "), start, end }); open = [];
  };
  for (const l of lines) {
    const d = STUDY_DATES.exec(l), text = l.replace(STUDY_DATES, "").trim();
    if (open.length && !d && SCHOOL.test(l)) close();
    if (text) open.push(text);
    if (d) close(d[1], d[2]);
  }
  close();
  return out;
}

/** Null when the file does not have the expected shape, so the general reader can try. */
export function readLinkedIn(text: string): ResumeData | null {
  const lines = text.replace(/\u00a0/g, " ").split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const cut = lines.indexOf("Contact"), first = lines.findIndex((l) => MAIN.includes(l));
  if (cut < 1 || first < 1 || first > cut) return null;
  const main = split(lines.slice(0, cut), MAIN), side = split(lines.slice(cut), SIDE);
  const [name, ...about] = main[""], work = jobs(main.Experience ?? []);
  if (!name || (main.Experience?.length && !work)) return null;

  const basics = { ...emptyBasics(), name };
  const last = about[about.length - 1] ?? "";
  if (about.length > 1 && (isPlace(last) || /^\p{Lu}[\p{L}]+( \p{Lu}[\p{L}]+){0,2}$/u.test(last))) basics.location = about.pop()!;
  basics.title = about.join(" ");
  let link = "";
  for (const l of side.Contact ?? []) {
    const phone = /^(\+?[\d\s().-]{7,}\d)\s*\((?:Mobile|Home|Work)\)$/.exec(l);
    if (phone) { basics.phone = phone[1]; continue; }
    if (/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(l)) { basics.email ||= l; continue; }
    // Long links are cut over several lines, ending with a label in brackets.
    link += l;
    const m = /^(\S+?)\s*\(([^)]+)\)$/.exec(link);
    if (!m) { if (/\)$/.test(link)) link = ""; continue; }
    if (m[2] === "LinkedIn") basics.linkedin = m[1];
    else if (/github\.com\//i.test(m[1])) basics.github ||= m[1];
    else if (/\./.test(m[1])) basics.website ||= m[1];
    link = "";
  }

  const list = (k: string) => sidebar(side[k] ?? []);
  const sections: ResumeData["sections"] = [];
  const add = (type: Parameters<typeof newSection>[0], items: Partial<Item>[], title?: string) => { if (items.length) sections.push(newSection(type, items, title)); };
  add("summary", main.Summary?.length ? [{ text: main.Summary.join(" ") }] : []);
  add("experience", work ?? []);
  add("education", studies(main.Education ?? []));
  add("skills", side["Top Skills"]?.length ? [{ text: list("Top Skills").join(", ") }] : []);
  add("certifications", list("Certifications").map((title) => ({ title })));
  add("languages", list("Languages").map((l) => { const m = /^(.+?)\s*\((.+)\)$/.exec(l); return m ? { title: m[1], subtitle: m[2] } : { title: l }; }));
  add("custom", list("Honors-Awards").map((title) => ({ title })), "Awards");
  add("custom", list("Publications").map((title) => ({ title })), "Publications");
  add("custom", list("Patents").map((title) => ({ title })), "Patents");
  return { basics, sections };
}
