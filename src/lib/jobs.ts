import { monthsInJobs } from "./check";
import { untouched } from "./sample";
import { itemHasContent, splitSkills, type ResumeData } from "./types";

export interface Job { id: string; title: string; company: string; place: string; posted: string; pay: string; text: string; url: string; full: boolean }
export interface JobSearch { title: string; skills: string; place: string; years: string }
export const NO_SEARCH: JobSearch = { title: "", skills: "", place: "", years: "" };
/** The first number is the years a person has, for comparing with what a job asks for. */
export const YEARS = [["", "Any"], ["0", "Fresher"], ["1", "1 to 2 years"], ["3", "3 to 5 years"], ["6", "6 to 9 years"], ["10", "10 years or more"]] as const;
const step = (y: number) => String([...YEARS].reverse().find(([v]) => v !== "" && y >= Number(v))?.[0] ?? "0");

/** Fills the search from a resume. Example text is left out, because it describes someone else. */
export function searchFrom(d: ResumeData, now = new Date()): JobSearch {
  const example = untouched(d), mine = (type: string) => d.sections.filter((s) => s.type === type && !example.has(s.id)).flatMap((s) => s.items).filter(itemHasContent);
  const b = example.has("basics") ? null : d.basics, jobs = mine("experience"), study = mine("education"), months = monthsInJobs(jobs, now);
  return {
    title: (b?.title || jobs[0]?.title || "").split(/[|/,(]/)[0].trim().slice(0, 80),
    skills: mine("skills").flatMap((i) => splitSkills(i.text)).slice(0, 12).join(", "),
    place: (b?.location || jobs[0]?.location || "").split(",")[0].trim().slice(0, 60),
    // A job without dates says nothing about how long it was.
    years: months ? step(months / 12) : !jobs.length && study.length ? "0" : "",
  };
}

const flat = (s: string) => ` ${s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}+#]+/gu, " ").trim()} `;
/** Which of these skills a job mentions. One and two letter names, such as C, R and Go, must match exactly. */
export function skillsIn(job: Pick<Job, "title" | "text">, skills: string[]): string[] {
  const all = `${job.title} ${job.text}`, soft = flat(all), exact = ` ${all.replace(/[^\p{L}\p{M}\p{N}+#&]+/gu, " ")} `;
  return skills.filter((s) => s.length < 3 ? exact.includes(` ${s} `) : soft.includes(flat(s)) || soft.includes(flat(s.replace(/\.?js$/i, ""))));
}

const RANGE = /(\d{1,2})(?:\.\d)?\s*\+?\s*(?:-|–|—|to)\s*(\d{1,2})(?:\.\d)?\s*\+?\s*(?:years?|yrs?)/gi, ONE = /(\d{1,2})(?:\.\d)?\s*\+?\s*(?:years?|yrs?)/gi;
/** The years of experience an advert asks for, when it says so. Other numbers of years, such as the age of the company, are ignored. */
export function yearsAsked(text: string): { min: number; max: number | null } | null {
  const near = (m: RegExpMatchArray) => /exp/i.test(text.slice(Math.max(0, m.index! - 40), m.index! + m[0].length + 40));
  for (const m of text.matchAll(RANGE)) { const min = Number(m[1]), max = Number(m[2]); if (min < max && max <= 30 && near(m)) return { min, max }; }
  for (const m of text.matchAll(ONE)) if (Number(m[1]) && Number(m[1]) <= 30 && near(m)) return { min: Number(m[1]), max: null };
  return /\bfreshers?\b/i.test(text) ? { min: 0, max: null } : null;
}
export const askedInWords = (a: { min: number; max: number | null }) => a.max ? `${a.min} to ${a.max} years` : a.min ? `${a.min}+ years` : "Freshers welcome";

export interface Fit { job: Job; skills: string[]; asks: ReturnType<typeof yearsAsked>; /** Asks for clearly more years than this person has. */ tooMuch: boolean; score: number }
/** Best first: the job title counts most, then the skills it names, then experience, then how new it is. */
export function rank(jobs: Job[], s: JobSearch, now = Date.now()): Fit[] {
  const skills = splitSkills(s.skills), words = flat(s.title).trim().split(" ").filter(Boolean), years = s.years === "" ? null : Number(s.years), next = years === null ? null : Number(YEARS[YEARS.findIndex(([v]) => v === s.years) + 1]?.[0] ?? 99);
  return jobs.map((job) => {
    const found = skillsIn(job, skills), asks = yearsAsked(`${job.title}. ${job.text}`), title = flat(job.title);
    const tooMuch = Boolean(asks && next !== null && asks.min >= next);
    const share = words.length ? words.filter((w) => title.includes(` ${w} `)).length / words.length : 0;
    const over = asks?.max != null && years !== null && years > asks.max, senior = years !== null && years < 3 && /\b(senior|sr|lead|head|director|principal|chief)\b/i.test(job.title);
    const age = Math.max(0, now - Date.parse(job.posted)) / 86_400_000;
    return { job, skills: found, asks, tooMuch, score: share * 4 + (words.length > 1 && title.includes(flat(s.title)) ? 2 : 0) + Math.min(5, found.length) + (tooMuch ? -5 : over ? -2 : asks && years !== null ? 1.5 : 0) - (senior ? 2 : 0) + Math.max(0, 1 - age / 30) };
  }).sort((a, b) => b.score - a.score);
}
export function ago(iso: string, now = Date.now()): string {
  const d = Math.floor((now - Date.parse(iso)) / 86_400_000);
  return d < 1 ? "Today" : d === 1 ? "Yesterday" : d < 7 ? `${d} days ago` : d < 14 ? "1 week ago" : `${Math.floor(d / 7)} weeks ago`;
}
