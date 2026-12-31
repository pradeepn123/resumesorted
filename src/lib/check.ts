import type { Box, FileFacts } from "./file-facts";
import { SLIPS, TOOL_NAMES } from "./spelling";
import { BLANK, itemHasContent, itemTitle, splitLines, splitSkills, type Item, type Resume, type ResumeData } from "./types";
import { opensWithAction } from "./verbs";
import { getTemplate } from "./templates";

export const GROUPS = {
  read: ["Can software read it?", "Application software (ATS) has to find these before a person sees them."],
  layout: ["Layout", "How the page is built, and where it needs fixing."],
  parts: ["Sections", "What recruiters expect to find."],
  words: ["Wording", "How strong and clean the lines are."],
} as const;
export type Group = keyof typeof GROUPS;
/** The text at fault. With `fix`, one click can put it right. */
export interface Found { text: string; fix?: string }
export interface Check { id: string; group: Group; label: string; ok: boolean; /** How much was earned when not all of it is right, from 0 to 1. */ part?: number; tip: string; weight: number; target: string; found?: Found[]; marks?: (Box & { page: number })[] }
export interface Report { score: number; /** How much of the reading and layout part passed. */ readable: number; checks: Check[]; notes: Check[]; groups: { id: Group; score: number; todo: number }[] }

export function plainText(d: ResumeData): string {
  return [...Object.entries(d.basics).filter(([k]) => k !== "photo").map(([, v]) => v), ...d.sections.filter((s) => s.visible).flatMap((s) => [s.title, ...s.items.flatMap((i) => [i.title, i.field, i.subtitle, i.location, i.text])])].filter(Boolean).join("\n");
}

const WEAK = /\b(responsible for|duties included|worked on|helped (?:with|to|in)|was part of|part of (?:the|a) team|involved in|participated in|assisted (?:with|in)|in charge of|tasked with)\b/i;
const BUZZ = /\b(hard[- ]?working|team player|go-getter|passionate|results?[- ]driven|results?[- ]oriented|detail[- ]oriented|self[- ]motivated|self[- ]starter|synergy|think(?:ing)? outside the box|dynamic (?:individual|professional|person)|quick learner|fast learner|best of breed|proven track record|excellent communication skills)\b/gi;
const FIRST = /(?:^|[\s(])(I|I'm|I've|my|me|myself)(?=[\s,.)]|$)/;
const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
/** Months since year 0, so two dates can be compared. A bare year counts from January, or to December for an end. */
export function monthOf(v: string, end = false, now = new Date()): number | null {
  if (/^(present|current|now|today|ongoing|till date)$/i.test(v.trim())) return now.getFullYear() * 12 + now.getMonth();
  const y = v.match(/(?:19|20)\d{2}/)?.[0]; if (!y) return null;
  const word = MONTHS.indexOf((v.match(/[a-z]{3}/i)?.[0] ?? "").toLowerCase()), num = Number(v.replace(y, "").match(/\d{1,2}/)?.[0] ?? 0);
  const m = word >= 0 ? word : num >= 1 && num <= 12 ? num - 1 : end ? 11 : 0;
  return Number(y) * 12 + m;
}
const dateStyle = (v: string) => (/[a-z]{3}/i.test(v) ? "words" : /\d{1,2}[/.-]\d{4}|\d{4}[/.-]\d{1,2}/.test(v) ? "numbers" : null);
const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const unique = (f: Found[]) => [...new Map(f.map((x) => [x.text.toLowerCase(), x])).values()];

/** Every check on a resume. `file` adds what only the uploaded file can show. */
export function review(data: ResumeData, look: { ats?: boolean; file?: FileFacts | null } = {}): Report {
  const { basics: b, sections } = data, file = look.file;
  const vis = sections.filter((s) => s.visible);
  const of = (t: string) => vis.filter((s) => s.type === t).flatMap((s) => s.items).filter(itemHasContent);
  const idOf = (t: string) => sections.find((s) => s.type === t)?.id ?? "add";
  const jobs = of("experience"), work = [...jobs, ...of("projects")];
  const bullets = work.flatMap((i) => splitLines(i.text));
  const summary = of("summary").map((i) => i.text).join(" ").trim();
  const words = summary.split(/\s+/).filter(Boolean).length;
  const skills = of("skills").flatMap((i) => splitSkills(i.text));
  const workId = jobs.length ? idOf("experience") : idOf("projects"), sumId = idOf("summary");
  const share = (l: string[]) => (bullets.length ? l.length / bullets.length : 0), as = (l: string[]): Found[] => l.map((text) => ({ text }));
  const checks: Check[] = [], notes: Check[] = [];
  const add = (group: Group, id: string, weight: number, target: string, ok: boolean, label: string, tip: string, more: Partial<Check> = {}) => { (weight ? checks : notes).push({ id, group, weight, target, ok, label, tip, ...(ok ? {} : more) }); };

  // 1. What software looks for first.
  add("read", "contact", 10, "basics", Boolean(b.name && b.email && b.phone), "Name, email and phone", `${[!b.name && "name", !b.email && "email", !b.phone && "phone"].filter(Boolean).join(" and ") || "All three"} not found. Recruiters need all three to reach you.`.replace(/^./, (c) => c.toUpperCase()), { part: [b.name, b.email, b.phone].filter(Boolean).length / 3 });
  if (work.length) {
    const none = jobs.filter((i) => !monthOf(i.start) && !monthOf(i.end)), styles = new Set(jobs.flatMap((i) => [i.start, i.end]).map(dateStyle).filter(Boolean));
    if (jobs.length) add("read", "dates", 6, workId, !none.length, "Every job has dates", "Software works out your years of experience from these. Use a month and year, such as Mar 2023.", { part: 1 - none.length / jobs.length, found: as(none.map((i) => itemTitle(i) || i.subtitle).filter(Boolean)) });
    if (styles.size) add("read", "datestyle", 3, workId, styles.size < 2, "Dates are written one way", "Some use words and some use numbers. Pick one, such as Mar 2023.", { found: as(jobs.flatMap((i) => [i.start, i.end]).filter((v) => dateStyle(v) === "numbers")) });
  }
  if (file) {
    const core = [[["experience", "projects"], "Experience"], [["education"], "Education"], [["skills"], "Skills"]] as const, lost = core.filter(([t]) => !vis.some((s) => (t as readonly string[]).includes(s.type))).map(([, n]) => n);
    add("read", "headings", 8, "add", !lost.length, "Section headings are recognised", `Not found: ${lost.join(", ")}. Give each section a plain heading, such as Experience, Education or Skills.`, { part: 1 - lost.length / core.length });
    const known = ["pdf", "docx"].includes(file.kind);
    if (file.kind !== "paste") add("read", "file", 4, "design", known && file.bytes < 2 * 1024 * 1024, "File type and size", known ? "This file is over 2 MB. Many job sites refuse large files, so make the pictures smaller." : "Send a PDF or Word (.docx) file. Those are what job sites accept.");
    const odd = file.text.filter((l) => /[\uE000-\uF8FF\uFFFD]/.test(l.replace(/[\uF0B7\uF0A7\uF0D8\uF0FC\uF076]/g, "")));
    if (file.kind === "pdf") add("read", "odd", 4, "design", !odd.length, "Every character can be read", "Some letters or icons come out as unreadable symbols. Icon fonts are the usual cause. Use words instead.", { found: as(odd.slice(0, 5).map((l) => l.replace(/[\uE000-\uF8FF\uFFFD]/g, "□"))) });
    const seen = file.text.join(" ").toLowerCase(), hidden = file.links.filter((u) => /linkedin|github/i.test(u) && !seen.includes(u.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")));
    if (file.links.length) add("read", "hidden", 3, "basics", !hidden.length, "Links are written out", "These are hidden behind a word or icon. Software and printed copies lose them, so write the address in full.", { found: as(hidden) });

    // 2. How the page is built.
    const at = file.pages.map((p, page) => ({ ...p, page }));
    if (known) add("layout", "columns", 8, "design", !file.columns, "One column", "Some software reads straight across and mixes two columns together. Put everything in one column.", { marks: at.flatMap((p) => (p.split ? [{ page: p.page, x: p.split - 6, y: Math.min(...p.lines.filter((l) => l.x >= p.split! - 1).map((l) => l.y)) - 6, w: p.w - p.split - 6, h: p.h * 0.9 - Math.min(...p.lines.filter((l) => l.x >= p.split! - 1).map((l) => l.y)) }] : [])) });
    if (file.kind === "docx") {
      add("layout", "tables", 5, "design", !file.tables && !file.textBoxes, "No tables or text boxes", `Found ${[file.tables && many(file.tables, "table"), file.textBoxes && many(file.textBoxes, "text box", "text boxes")].filter(Boolean).join(" and ")}. Some software skips what is inside them. Use plain lines of text.`);
      add("layout", "margin", 5, "basics", !/@|\d{6}/.test(file.margin.replace(/[\s()-]/g, "")), "Contact details are on the page itself", "They sit in the Word header or footer, which some software never reads. Move them to the top of the page.", { found: as([file.margin.slice(0, 120)]) });
    }
    const big = at.flatMap((p) => p.pictures.filter((i) => i.w * i.h > p.w * p.h * 0.006).map((i) => ({ page: p.page, ...i })));
    if (["pdf", "docx"].includes(file.kind)) add("layout", "pictures", 3, "design", file.kind === "pdf" ? !big.length : !file.pictures, "No pictures", "Software cannot read a picture, so make sure no words are inside one. If it is your photo, keep it only where employers expect one.", { marks: big });
    if (at.length) {
      const lines = at.flatMap((p) => p.lines.map((l) => ({ ...l, page: p.page }))), tiny = lines.filter((l) => l.h < 8 && l.text.length > 3), total = lines.reduce((n, l) => n + l.text.length, 0);
      add("layout", "small", 5, "design", tiny.reduce((n, l) => n + l.text.length, 0) < total * 0.05, "Text is large enough", "Text under 8 points is hard to read on screen and on paper. Aim for 10 to 12.", { marks: tiny.slice(0, 60) });
      const edge = at.flatMap((p) => p.lines.filter((l) => l.x < 17 || l.x + l.w > p.w - 14 || l.y < 12 || l.y + l.h > p.h - 10).map((l) => ({ ...l, page: p.page })));
      add("layout", "edges", 4, "design", !edge.length, "Clear space at the edges", "This text is so close to the edge that a printer may cut it off. Leave at least 1 cm.", { marks: edge.slice(0, 40) });
      const last = at[at.length - 1], fill = Math.max(0, ...last.lines.map((l) => l.y + l.h)) / last.h;
      if (at.length > 1) add("layout", "spill", 3, "design", fill > 0.25, "The last page is worth having", "Only a few lines run on to the last page. Trim them, or make the spacing tighter.", { marks: last.lines.map((l) => ({ ...l, page: last.page })) });
    }
    if (file.pageCount) add("layout", "pages", 5, "design", file.pageCount <= 2, "One or two pages", `Yours is ${file.pageCount} pages. Keep the last ten years and what fits this job.`);
  } else if (look.ats !== undefined) add("layout", "layout", 5, "design", look.ats, "One column", "Some application systems misread two columns. Under Templates, pick a template marked One column.");

  // 3. What people expect to find.
  add("parts", "title", 5, "basics", Boolean(b.title), "Job title under your name", "Use the title from the job you want, such as Sales Manager.");
  add("parts", "links", 5, "basics", Boolean(b.linkedin || b.github || b.website), "A profile or portfolio link", "Add LinkedIn, GitHub or your own site.");
  add("parts", "summary", 10, sumId, words >= 15 && words <= 90, "Summary of 15 to 90 words", words ? `Yours is ${words} words.` : "Say who you are, what you do well and what you want next.");
  add("parts", "work", 15, workId, work.length >= 2, "At least two jobs or projects", "Students: college projects, internships and club work all count.");
  add("parts", "skills", 5, idOf("skills"), skills.length >= 6, "Six or more skills", `You have ${skills.length}. List the tools named in the job ad that you really know.`);
  add("parts", "education", 5, idOf("education"), of("education").length > 0, "Education", "Add your degree, school and dates.");
  if (b.email) add("parts", "email", 2, "basics", !/(cool|sexy|hot|devil|angel|princess|prince|king|queen|dude|babe|baby|lover|gamer|rock|cute|ninja|killer|boss)/i.test(b.email.split("@")[0].replace(b.name.toLowerCase().replace(/\s/g, ""), "")) || new RegExp(b.name.split(/\s+/).filter((x) => x.length > 2).join("|") || "$^", "i").test(b.email), "Email address looks professional", "Use one made from your name.", { found: as([b.email]) });
  const ordered = jobs.map((i) => monthOf(i.end, true) ?? monthOf(i.start)).filter((n): n is number => n !== null);
  if (ordered.length > 1) add("parts", "order", 4, workId, ordered.every((n, i) => !i || n <= ordered[i - 1]), "Newest job first", "Recruiters read from the top, so put your latest job there.");

  // 4. The lines themselves.
  const pick = (re: RegExp) => bullets.filter((l) => re.test(l));
  if (bullets.length || summary) {
    const strong = bullets.filter(opensWithAction), plain = bullets.filter((l) => !opensWithAction(l)), counted = bullets.filter((l) => /\d/.test(l)), long = bullets.filter((l) => l.length > 220), thin = work.filter((i) => splitLines(i.text).length < 2);
    add("words", "bullets", 10, workId, work.length > 0 && !thin.length, "Two or more points per entry", "Give every job and project at least two points.", { found: as(thin.map((i) => itemTitle(i) || i.subtitle).filter(Boolean)) });
    add("words", "verbs", 10, workId, share(strong) >= 0.6, "Points start with an action verb", `${strong.length} of ${bullets.length} do. Start with words like built, led or reduced.`, { found: as(plain) });
    add("words", "numbers", 10, workId, share(counted) >= 0.3, "Results with numbers", `${counted.length} of ${bullets.length} points have a number. Add users, time saved, or team size.`, { found: as(bullets.filter((l) => !/\d/.test(l))) });
    add("words", "length", 5, workId, bullets.length > 0 && !long.length, "Points are short", long.length ? `${long.length} run past two lines. Split or trim them.` : "Keep each point under two lines.", { found: as(long) });
    const blank = [...bullets, summary].filter((l) => BLANK.test(l));
    add("words", "blanks", 5, blank.length && !bullets.some((l) => BLANK.test(l)) ? sumId : workId, !blank.length, "No blanks left to fill in", "Replace words in [brackets] with your own details, or delete them.", { found: as(blank) });
    if (bullets.length) {
      const weak = pick(WEAK), first = new Map<string, string[]>();
      add("words", "weak", 5, workId, !weak.length, "No weak openings", "Phrases like “responsible for” say what the job was, not what you did. Say the action and the result.", { found: as(weak) });
      for (const l of strong) { const v = l.split(/\s/)[0].toLowerCase(); first.set(v, [...(first.get(v) ?? []), l]); }
      const again = [...first].filter(([, l]) => l.length > 2);
      add("words", "repeat", 3, workId, !again.length, "Different opening words", `${again.map(([v, l]) => `“${v}” starts ${l.length} points`).join(", ")}. Swap some for another verb.`, { found: as(again.flatMap(([, l]) => l)) });
      const stops = bullets.filter((l) => /[.!]$/.test(l)), few = stops.length * 2 > bullets.length ? bullets.filter((l) => !/[.!]$/.test(l)) : stops;
      add("words", "stops", 2, workId, !stops.length || stops.length === bullets.length, "Full stops used the same way", "Some points end with a full stop and some do not. Choose one.", { found: few.map((text) => ({ text, fix: /[.!]$/.test(text) ? text.replace(/[.!]+$/, "") : `${text}.` })) });
    }
    const said = [summary, ...bullets], buzz = said.flatMap((l) => l.match(BUZZ) ?? []), mine = bullets.filter((l) => FIRST.test(l));
    add("words", "buzz", 3, sumId, !buzz.length, "No empty phrases", "Everyone writes these, so they say nothing. Show it with an example instead.", { found: unique(as(buzz)) });
    add("words", "first", 2, workId, !mine.length, "No “I” or “my” in your points", "Points leave these out. Write “Built the login page”, not “I built the login page”.", { found: as(mine) });
    // Spelling, over everything written except names of people and places.
    const all = [b.title, summary, ...vis.flatMap((s) => s.items.flatMap((i) => [i.title, ...(s.type === "summary" ? [] : splitLines(i.text))]))].filter(Boolean), slips: Found[] = [], same: Found[] = [];
    for (const l of all) {
      for (const m of l.matchAll(/(?<![\w./@-])[A-Za-z]+(?![\w/@]|\.\w)/g)) {
        const w = m[0], right = SLIPS.get(w.toLowerCase()), tool = TOOL_NAMES.get(w.toLowerCase());
        if (right) slips.push({ text: w, fix: w[0] === w[0].toUpperCase() ? right[0].toUpperCase() + right.slice(1) : right });
        else if (tool && w !== tool && w !== w.toUpperCase()) same.push({ text: w, fix: tool });
      }
      for (const m of l.matchAll(/\b([A-Za-z]{2,}) \1\b/gi)) slips.push({ text: m[0], fix: m[1] });
    }
    add("words", "spelling", 6, workId, !slips.length, "No common spelling mistakes", "Recruiters notice these first.", { found: unique(slips) });
    add("words", "names", 2, idOf("skills"), !same.length, "Tools are spelled properly", "Write tool names the way their makers do.", { found: [...new Map(same.map((x) => [x.text, x])).values()] });
  }

  // Worth knowing, but nothing to lose points over.
  const spans = jobs.map((i) => ({ i, a: monthOf(i.start), z: monthOf(i.end, true) })).filter((x): x is { i: Item; a: number; z: number } => x.a !== null && x.z !== null).sort((p, q) => p.a - q.a);
  let until = spans[0]?.z ?? 0; const gaps: string[] = [];
  for (const s of spans.slice(1)) { if (s.a - until > 6) gaps.push(`${s.a - until - 1} months before ${itemTitle(s.i) || s.i.subtitle}`); until = Math.max(until, s.z); }
  if (gaps.length) add("parts", "gaps", 0, workId, false, "A gap between jobs", "Gaps are common and fine. Have a short answer ready, or add the course or project you did then.", { found: as(gaps) });
  if (b.dob || b.nationality) add("parts", "private", 0, "basics", false, "Personal details", "Your date of birth or nationality is on the page. In many countries employers ask you to leave these out.");
  const shown = skills.filter((k) => `${bullets.join(" ")} ${work.map((i) => i.subtitle).join(" ")}`.toLowerCase().includes(k.toLowerCase()));
  if (skills.length >= 4 && bullets.length && shown.length < 2) add("parts", "proof", 0, workId, false, "Skills with no example", `Only ${shown.length} of your ${skills.length} skills appear in a job or project. Mention where you used the main ones.`);

  const pct = (l: Check[]) => { const all = l.reduce((n, c) => n + c.weight, 0); return all ? Math.round((l.reduce((n, c) => n + c.weight * (c.ok ? 1 : (c.part ?? 0)), 0) / all) * 100) : 100; };
  return {
    checks, notes, score: pct(checks), readable: pct(checks.filter((c) => c.group === "read" || c.group === "layout")),
    groups: (Object.keys(GROUPS) as Group[]).map((id) => { const l = checks.filter((c) => c.group === id); return { id, score: pct(l), todo: l.filter((c) => !c.ok).length, any: l.length }; }).filter((g) => g.any).map(({ id, score, todo }) => ({ id, score, todo })),
  };
}
/** The checks for a resume made here, where the template decides the layout. */
export const runChecks = (r: Resume): Report => review(r.data, { ats: getTemplate(r.design.template).ats });

/** Puts one finding right everywhere it appears. Single words are matched whole, so "manger" never touches "mangers". */
export function fixText(d: ResumeData, text: string, fix: string): ResumeData {
  const safe = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), re = /^[A-Za-z]+$/.test(text) ? new RegExp(`(?<![\\w./@-])${safe}(?![\\w/@]|\\.\\w)`, "g") : new RegExp(`${/^\w/.test(text) ? "(?<!\\w)" : ""}${safe}${/\w$/.test(text) ? "(?!\\w)" : ""}`, "g"), put = (v: string) => v.replace(re, () => fix);
  // A full stop is added or removed only on the whole line.
  const lines = (v: string) => (text.replace(/[.!]+$/, "") === fix.replace(/[.!]+$/, "") ? v.split("\n").map((l) => (splitLines(l)[0] === text ? l.replace(text, () => fix) : l)).join("\n") : put(v));
  return { ...d, basics: { ...d.basics, title: put(d.basics.title) }, sections: d.sections.map((s) => ({ ...s, items: s.items.map((i) => ({ ...i, title: put(i.title), text: lines(i.text) })) })) };
}
/** Months worked. Jobs held at the same time count once. */
export const monthsInJobs = (jobs: Item[], now = new Date()) => new Set(jobs.flatMap((i) => { const a = monthOf(i.start, false, now), z = monthOf(i.end, true, now); return a === null || z === null || z < a || z - a > 720 ? [] : Array.from({ length: z - a + 1 }, (_, n) => a + n); })).size;
/** The details an application form would try to fill in from this resume. */
export function readOut(d: ResumeData, now = new Date()): [string, string][] {
  const b = d.basics, of = (t: string) => d.sections.filter((s) => s.type === t).flatMap((s) => s.items).filter(itemHasContent), jobs = of("experience"), study = of("education")[0], skills = of("skills").flatMap((i) => splitSkills(i.text));
  const months = monthsInJobs(jobs, now), years = Math.round(months / 12);
  return [["Name", b.name], ["Email", b.email], ["Phone", b.phone], ["Place", b.location], ["Links", [b.linkedin, b.github, b.website].filter(Boolean).join(", ")], ["Job title", b.title], ["Latest job", jobs[0] ? [jobs[0].title, jobs[0].subtitle].filter(Boolean).join(", ") : ""], ["Time in jobs", months ? (months < 12 ? many(months, "month") : `about ${many(years, "year")}`) : ""], ["Education", study ? [study.title, study.field, study.subtitle].filter(Boolean).join(", ") : ""], ["Skills", skills.length ? `${skills.length}: ${skills.slice(0, 8).join(", ")}${skills.length > 8 ? " and more" : ""}` : ""]];
}
/** Where on the uploaded pages a finding sits. */
export function marksFor(c: Check, file: FileFacts): (Box & { page: number })[] {
  if (c.marks?.length) return c.marks;
  const flat = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim(), want = (c.found ?? []).map((f) => flat(f.text)).filter((s) => s.length > 2);
  return file.pages.flatMap((p, page) => p.lines.filter((l) => { const t = flat(l.text); return t.length > 2 && want.some((w) => ` ${t} `.includes(` ${w} `) || (t.length > 11 && w.includes(t))); }).map((l) => ({ ...l, page })));
}

const STOP = new Set("a able about across all also an and any are as at be been being best both but by can candidate candidates company day do does each etc every experience experienced for from full get give good great has have help high how if in include including into is it its job join knowledge like looking love make many minimum more must need new nice not of on one or other our out over own plus preferred project projects provide related required requirements responsibilities responsible role should skills some strong such team teams than that the their them then there these they this those through time to understanding up us use used using want we well what when where which while who will with within work working would year years you your ability bachelor degree similar based ensure environment proficiency proficient familiarity excellent hands-on".split(" "));
const tokens = (t: string) => t.toLowerCase().match(/[a-z][a-z0-9+#]*(?:[.\-/][a-z0-9+#]+)*/g) ?? [];

/** Most repeated terms in a job ad, split by whether the resume mentions them. */
export function matchJob(d: ResumeData, ad: string): { found: string[]; missing: string[]; percent: number } {
  const have = new Set(tokens(plainText(d)).flatMap((t) => [t, ...t.split(/[-/]/)]).flatMap((t) => [t, t.replace(/\.js$/, ""), t.replace(/s$/, "")]));
  const count = new Map<string, number>();
  for (const t of tokens(ad)) if (t.length > 1 && !STOP.has(t)) count.set(t, (count.get(t) ?? 0) + 1);
  const terms = [...count].sort((a, b) => b[1] - a[1]).slice(0, 24).map(([t]) => t);
  const has = (t: string) => have.has(t) || have.has(t.replace(/s$/, "")) || have.has(t.replace(/\.js$/, ""));
  const found = terms.filter(has), missing = terms.filter((t) => !has(t));
  return { found, missing, percent: terms.length ? Math.round((found.length / terms.length) * 100) : 0 };
}
