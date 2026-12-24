import { emptyBasics, newSection, splitLines, type Item, type ResumeData, type SectionType } from "../types";
import { startsWithVerb } from "../verbs";

const HEADINGS: [SectionType, RegExp][] = [
  ["summary", /^((professional|career|executive|personal)\s+)?(summary|profile|objective|about( me)?)$/],
  ["experience", /^((professional|work|relevant|industry)\s+)?(experience|history|employment( history)?|work|internships?)$/],
  ["education", /^(education(al)?( (background|qualifications?|details))?|academics?( (background|details|qualifications?))?|qualifications?)$/],
  ["projects", /^((personal|academic|key|selected|side|major|notable)\s+)?projects?$/],
  ["skills", /^((core|technical|key|professional)\s+)*(skills?|competencies|technologies|tech stack|expertise)( summary)?$/],
  ["certifications", /^(certifications?|certificates?|licen[sc]es?|courses)( (and|&) (certifications?|certificates?|licen[sc]es?|courses|training))?$/],
  ["languages", /^languages?( known)?$/],
  ["custom", /^(awards?|achievements?|honou?rs?|publications?|volunteer(ing)?( experience)?|interests?|hobbies|activities|extra-?curricular( activities)?|leadership|references?|training)( (and|&) \w+)?$/],
];
export function headingType(line: string): SectionType | null {
  if (line.length > 48 || /[.,;@\d]/.test(line)) return null;
  const s = line.toLowerCase().replace(/^[#\s/<{[]+|[\s:/>}\]_-]+$/g, "").replace(/\s+/g, " ").trim();
  return HEADINGS.find(([, re]) => re.test(s))?.[0] ?? null;
}

export const isContactHeading = (l: string) => /^(contact( (info(rmation)?|details|me))?|personal (info(rmation)?|details))\s*:?$/i.test(l.trim());
const CODE = /\b(javascript|typescript|python|java|sql|html5?|css3?|php|ruby|kotlin|swift|golang|rust|scala)\b|c\+\+|c#/i;
const LEVEL = /^\(?(native|fluent|basic|beginner|elementary|intermediate|advanced|conversational|professional|proficient|bilingual|mother tongue|(full |limited )?(professional|working)( working)? proficiency|native( or bilingual)?( proficiency)?|[abc][12])\)?$/i;
const ONLY_URL = /^(https?:\/\/)?(www\.)?[\w-]+(\.[\w-]+)*\.[a-z]{2,}(\/\S*)?$/i;
const isUrl = (s: string) => ONLY_URL.test(s) && (/^https?:|\//.test(s) || /\.(com|dev|io|in|net|org|app)$/i.test(s)) && !/^[A-Z][\w]*\.js$/i.test(s);

const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
const POINT = `(?:${MONTH}\\s*,?\\s*'?(?:\\d{4}|\\d{2})|\\d{1,2}[/.-]\\d{4}|\\d{4}[/.-]\\d{1,2}|(?:19|20)\\d{2})`;
const NOW = "(?:present|current|now|today|ongoing|till date)";
const RANGE = new RegExp(`\\(?\\b(${POINT})\\s*(?:-|–|—|to|until)\\s*(${POINT}|${NOW})\\)?`, "i");
const SINGLE = new RegExp(`\\(?\\b(${POINT})\\)?\\s*$`, "i");

export function takeDates(line: string): { rest: string; start: string; end: string } | null {
  const m = RANGE.exec(line);
  const clean = (s: string) => s.replace(/\t/g, " | ").replace(/\s+/g, " ").replace(/^[\s|,·•–—-]+|[\s|,·•–—(-]+$/g, "").trim();
  if (m) return { rest: clean(line.replace(m[0], " ")), start: m[1].trim(), end: m[2].trim() };
  const s = SINGLE.exec(line);
  if (s && line.length < 120) return { rest: clean(line.slice(0, s.index)), start: "", end: s[1].trim() };
  return null;
}

/** Everyday ways to open a point. A capital is needed, because a wrapped line can carry on with the same words. */
const PLAIN_START = /^(?:Responsible for|Worked (?:on|with|in|as)|Helped|Assisted|Participated in|Involved in|Collaborated) /;
const BULLET = /^\s*(?:[•●▪■◦‣∙·*➢➤✓]|[–-](?=\s))\s*/;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/;
const PHONE = /(?:\+?\d[\d\s().-]{7,}\d)/;
const URL_RE = /(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?:\/[^\s|,]*)?/gi;

function splitHead(s: string): string[] {
  const parts = s.split(/\s+[|·•]\s+|\t+|\s+[–—-]\s+|\s+at\s+(?=[A-Z])/).map((x) => x.trim()).filter(Boolean);
  if (parts.length !== 1) return parts;
  // "Role, Company, City, Country": the first two are names, the rest is a place.
  const [a, b, ...rest] = parts[0].split(/,\s+/);
  return [a, b, rest.join(", ")].filter(Boolean);
}

function parseEntries(lines: string[], type: SectionType): Partial<Item>[] {
  const items: Partial<Item>[] = [];
  let cur: (Partial<Item> & { body: string[] }) | null = null;
  let lastWasBullet = false;
  const open = () => { cur = { title: "", subtitle: "", body: [] }; items.push(cur); return cur; };
  const addHead = (c: Partial<Item>, text: string) => {
    let parts = splitHead(text);
    // "B.E., Computer Science": the second part is a subject unless it names a school.
    if (type === "education" && !c.title && parts.length > 1 && !/\t|\s[|·•]\s/.test(text) && !/college|universit|institut|school|academy|polytechnic/i.test(parts[1])) { c.field = parts[1]; parts = [parts[0], ...parts.slice(2)]; }
    // With the title already known, "Company, City, Country" is one name and a place.
    const list = c.title && !c.subtitle && parts.length > 2 ? [parts[0], parts.slice(1).join(", ")] : parts;
    for (const p of list) {
      if (!c.url && isUrl(p)) c.url = p;
      else if (!c.title) c.title = p;
      else if (!c.subtitle) c.subtitle = p;
      else if (!c.location && p.length < 50 && type !== "projects") c.location = p;
      else c.subtitle += `, ${p}`;
    }
  };
  lines.forEach((raw, i) => {
    // Some PDFs draw bullets as shapes, leaving no character: an action verb gives them away.
    const isBullet = BULLET.test(raw) || (Boolean(cur) && (startsWithVerb(raw.trim()) || PLAIN_START.test(raw.trim())) && !takeDates(raw));
    const line = raw.replace(BULLET, "").trim();
    if (!line) return;
    if (isBullet) { (cur ?? open()).body.push(line); lastWasBullet = true; return; }
    if (cur && !(cur as Partial<Item>).url && isUrl(line)) { (cur as Partial<Item>).url = line; return; }
    const dates = line.length < 160 ? takeDates(line) : null;
    const c = cur as (Partial<Item> & { body: string[] }) | null;
    if (dates) {
      // A dated line starts a new entry unless the open one is still waiting for its dates.
      const target = c && !c.start && !c.end && !c.body.length ? c : open();
      target.start = dates.start; target.end = dates.end;
      if (dates.rest) addHead(target, dates.rest);
      lastWasBullet = false; return;
    }
    if (!c) { addHead(open(), line); return; }
    // Wrapped bullet text: continues in lower case or after an unfinished line.
    const prev = c.body[c.body.length - 1];
    const nextHasDate = lines.slice(i + 1, i + 3).some((l) => !BULLET.test(l) && takeDates(l));
    const looksHead = line.length < 90 && /^[A-Z0-9]/.test(line) && !/[.;,]$/.test(line);
    if (lastWasBullet && prev !== undefined) {
      if (looksHead && (nextHasDate || (type === "projects" && BULLET.test(lines[i + 1] ?? "")))) { addHead(open(), line); lastWasBullet = false; }
      else c.body[c.body.length - 1] = `${prev} ${line}`;
      return;
    }
    if (looksHead && !c.body.length && (!c.title || !c.subtitle)) { addHead(c, line); return; }
    if (looksHead && nextHasDate && (c.start || c.end)) { addHead(open(), line); return; }
    if (prev !== undefined && /^[a-z(&]/.test(line)) c.body[c.body.length - 1] = `${prev} ${line}`;
    else c.body.push(line);
  });
  return items.map((it) => { const { body, ...rest } = it as Partial<Item> & { body: string[] }; return { ...rest, text: body.join("\n") }; });
}

function parseSection(type: SectionType, lines: string[]): Partial<Item>[] {
  const clean = lines.map((l) => l.replace(BULLET, "").trim()).filter(Boolean);
  if (type === "summary") return [{ text: clean.join(" ") }];
  if (type === "skills") {
    const joined: string[] = [];
    for (const l of lines) {
      const t = l.replace(BULLET, "").trim();
      if (!t) continue;
      // A line without its own bullet or label continues the one above when that ended mid-list.
      if (joined.length && !BULLET.test(l) && !/^[^,:]{2,40}:/.test(t) && /[,&]$/.test(joined[joined.length - 1])) joined[joined.length - 1] += ` ${t}`;
      else joined.push(t);
    }
    const groups: Partial<Item>[] = [], loose: string[] = [];
    for (let n = 0; n < joined.length; n++) {
      let l = joined[n];
      // A short label on its own line, with its list underneath.
      if (!/[,:\t]/.test(l) && l.length < 40 && /,/.test(joined[n + 1] ?? "") && !/:/.test(joined[n + 1])) l = `${l}: ${joined[++n]}`;
      const m = /^([^,:]{2,40}):\s*(.+)$/.exec(l);
      if (m) groups.push({ title: m[1].trim(), text: m[2].replace(/\t+/g, ", ") });
      else loose.push(...l.split(/\t+|\s{3,}/).map((s) => s.trim()).filter(Boolean));
    }
    if (loose.length) groups.push({ text: loose.join(", ") });
    return groups;
  }
  if (type === "languages") {
    const out: Partial<Item>[] = [];
    for (const s of clean.flatMap((l) => l.split(/[,;\t|]/)).map((x) => x.trim()).filter(Boolean)) {
      const m = /^(.+?)\s*(?:[-–—:]\s*|\()([^)]+)\)?$/.exec(s), last = out[out.length - 1];
      if (LEVEL.test(s) && last && !last.subtitle) last.subtitle = s.replace(/[()]/g, "");
      else out.push(m ? { title: m[1], subtitle: m[2] } : { title: s });
    }
    return out;
  }
  if (type === "certifications") {
    return clean.map((l) => {
      const d = takeDates(l); const [title, ...rest] = splitHead(d?.rest || l);
      return { title: title ?? l, subtitle: rest.join(", "), start: d ? [d.start, d.end].filter(Boolean).join(" – ") : "" };
    });
  }
  return parseEntries(lines, type);
}

export function structureResume(text: string): ResumeData {
  const lines = text.replace(/\r/g, "").replace(/[\u00a0\u2007]/g, " ").replace(/[\u200b\ufeff\uf0b7\uf0a7\uf0d8\uf0fc\uf076]/g, (c) => (c > "\ue000" && c !== "\ufeff" ? "•" : "")).split("\n").map((l) => l.trimEnd());
  const basics = emptyBasics();
  const groups: { type: SectionType; title: string; lines: string[] }[] = [];
  const intro: string[] = [];
  let contact = false;
  for (const [n, l] of lines.entries()) {
    const t = l.trim();
    if (isContactHeading(t)) { contact = true; continue; }
    let type = t && !BULLET.test(t) ? headingType(t) : null;
    // "Languages" inside a skills section usually means programming languages.
    if (type === "languages" && groups[groups.length - 1]?.type === "skills" && CODE.test(lines.slice(n + 1, n + 3).join(" "))) type = null;
    if (type) contact = false;
    if (contact) { intro.push(t); continue; }
    if (type) {
      const same = type !== "custom" && groups.find((g) => g.type === type);
      if (same) groups.push(...groups.splice(groups.indexOf(same), 1));
      else groups.push({ type, title: t.replace(/^[#\s/]+|[:\s]+$/g, "").replace(/\w\S*/g, (w) => (w === w.toUpperCase() && w.length > 1 ? w[0] + w.slice(1).toLowerCase() : w)), lines: [] });
    } else if (groups.length) groups[groups.length - 1].lines.push(l);
    else intro.push(t);
  }

  // Contact details: anywhere for email and profiles, near the top for the rest.
  basics.email = EMAIL.exec(text)?.[0] ?? "";
  basics.linkedin = /(?:[a-z]+\.)?linkedin\.com\/[^\s|,)]+/i.exec(text)?.[0] ?? "";
  basics.github = /github\.com\/[\w-]+(?![\w/-])/i.exec(text)?.[0] ?? "";
  const contactPool = intro.length ? intro.join("\n") : text.slice(0, 600);
  // "2016 - 2020" has enough digits to look like a phone number.
  const noDates = (t: string) => t.replace(new RegExp(RANGE, "gi"), " ");
  basics.phone = (PHONE.exec(noDates(contactPool)) ?? PHONE.exec(noDates(text)))?.[0].trim() ?? "";
  if (basics.phone.replace(/\D/g, "").length < 8) basics.phone = "";

  const leftovers: string[] = [];
  for (const l of intro.filter(Boolean)) {
    let r = l;
    for (const v of [basics.email, basics.phone, basics.linkedin, basics.github]) if (v) r = r.replace(v, "\t");
    r = r.replace(/https?:\/\/(www\.)?(?=\s|$)/gi, "\t");
    for (const u of r.match(URL_RE) ?? []) if (/\//.test(u) || /\.(com|dev|io|in|me|net|org|co|app)$/i.test(u)) { basics.website ||= u; r = r.replace(u, "\t"); }
    for (const p of r.split(/\t+|\s*[|•·]\s*/).map((x) => x.replace(/^(e-?mail|phone|mobile|tel|address|location|linkedin|github|website|portfolio)\s*:?\s*/i, "").replace(/^[\s,:–-]+|[\s,:–-]+$/g, "")).filter((x) => x.length > 1)) {
      if (!basics.name && /^[\p{L}][\p{L}\s.'-]{1,48}$/u.test(p)) basics.name = p === p.toUpperCase() ? p.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, (c) => c.toUpperCase()) : p;
      else if (!basics.location && basics.name && p.length < 50 && /^[\p{L}\s.'-]+,\s*[\p{L}\s.,'\d-]+$/u.test(p) && !/developer|engineer|designer|manager|student/i.test(p)) basics.location = p;
      else if (!basics.location && !basics.title && basics.name && /^\p{Lu}\p{Ll}+$/u.test(p) && !/(er|or|ist|ant|ect|dent|intern|lead|nurse)$/i.test(p)) basics.location = p;
      else if (!basics.title && basics.name && p.length < 80 && !/[.!?]$/.test(p)) basics.title = p;
      else leftovers.push(p);
    }
  }
  const sections = groups.map((g) => newSection(g.type, parseSection(g.type, g.lines), g.title)).filter((s) => s.items.some((i) => i.title || i.text));
  // Unlabelled opening text is kept, never dropped.
  if (leftovers.length) {
    const joined = splitLines(leftovers.join("\n")).join(" ");
    const sum = sections.find((s) => s.type === "summary");
    if (sum) sum.items[0].text = `${joined} ${sum.items[0].text}`.trim();
    else sections.unshift(newSection("summary", [{ text: joined }]));
  }
  return { basics, sections };
}
