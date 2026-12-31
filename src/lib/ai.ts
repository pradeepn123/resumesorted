import { z } from "zod";
import { emptyBasics, newSection, type Item, type ResumeData } from "./types";

/** AI requests each account gets. A first draft counts as three. */
export const AI_FREE = 5;
export const DRAFT_COST = 3;

const t = (max: number) => z.string().max(max);
export const askSchema = z.discriminatedUnion("task", [
  z.object({ task: z.literal("write"), mode: z.enum(["new", "improve"]), kind: z.enum(["summary", "points", "skills", "details"]), section: t(100), entry: t(500), ask: t(600), text: t(6000), resume: t(14000), jobAd: t(8000) }),
  z.object({ task: z.literal("draft"), about: z.string().min(20).max(6000) }),
  z.object({ task: z.literal("letter"), mode: z.enum(["new", "improve"]), role: t(300), company: t(300), ask: t(600), text: t(6000), resume: t(14000), jobAd: t(8000) }),
  z.object({ task: z.literal("review"), resume: z.string().min(40).max(14000), jobAd: t(8000) }),
]);
export type Ask = z.infer<typeof askSchema>;

export const optionsSchema = z.object({ options: z.array(z.string()) });
export const letterSchema = z.object({ paragraphs: z.array(z.string()) });
/** One thing the proofread found. `quote` is copied from the resume, so the fix can be put in its place. */
export const reviewSchema = z.object({ issues: z.array(z.object({ quote: z.string(), kind: z.enum(["spelling", "grammar", "unclear", "weak"]), problem: z.string(), fix: z.string() })) });
export type Issue = z.infer<typeof reviewSchema>["issues"][number];
const s = z.string(), entry = z.object({ title: s, organisation: s, location: s, start: s, end: s, points: z.array(s) });
export const draftSchema = z.object({
  name: s, jobTitle: s, email: s, phone: s, location: s, linkedin: s, github: s, website: s, summary: s,
  experience: z.array(entry), projects: z.array(z.object({ name: s, technologies: s, link: s, points: z.array(s) })),
  education: z.array(z.object({ degree: s, field: s, school: s, start: s, end: s, points: z.array(s) })),
  skills: z.array(z.object({ group: s, items: z.array(s) })), certifications: z.array(z.object({ name: s, issuer: s, date: s })), languages: z.array(z.object({ name: s, level: s })),
});
export type Draft = z.infer<typeof draftSchema>;

export function draftToResume(d: Draft): ResumeData {
  const list = (p: string[]) => p.map((x) => x.trim()).filter(Boolean).join("\n");
  const make = (type: Parameters<typeof newSection>[0], items: Partial<Item>[], keep = false) => (items.length || keep ? [newSection(type, items.length ? items : [{}])] : []);
  const work = make("experience", d.experience.map((e) => ({ title: e.title, subtitle: e.organisation, location: e.location, start: e.start, end: e.end, text: list(e.points) })), true);
  const study = make("education", d.education.map((e) => ({ title: e.degree, field: e.field, subtitle: e.school, start: e.start, end: e.end, text: list(e.points) })), true);
  const projects = make("projects", d.projects.map((e) => ({ title: e.name, subtitle: e.technologies, url: e.link, text: list(e.points) })));
  return {
    basics: { ...emptyBasics(), name: d.name, title: d.jobTitle, email: d.email, phone: d.phone, location: d.location, linkedin: d.linkedin, github: d.github, website: d.website },
    sections: [
      ...make("summary", d.summary ? [{ text: d.summary }] : [], true),
      ...(d.experience.length ? [...work, ...projects, ...study] : [...study, ...projects, ...work]),
      ...make("skills", d.skills.map((k) => ({ title: k.group, text: k.items.join(", ") })), true),
      ...make("certifications", d.certifications.map((c) => ({ title: c.name, subtitle: c.issuer, start: c.date }))),
      ...make("languages", d.languages.map((l) => ({ title: l.name, subtitle: l.level }))),
    ],
  };
}
