export const SECTION_TYPES = [
  "summary", "experience", "education", "projects", "skills", "certifications", "languages", "custom",
] as const;
export type SectionType = (typeof SECTION_TYPES)[number];

/** One shape for every section; the labels in SECTION_META say what each field means. */
export interface Item {
  id: string;
  title: string;
  subtitle: string;
  /** Field of study. */
  field: string;
  location: string;
  start: string;
  end: string;
  url: string;
  /** Multi-line. In entry sections each line is a bullet. */
  text: string;
}
export interface Section {
  id: string;
  type: SectionType;
  title: string;
  visible: boolean;
  items: Item[];
}
export interface Basics {
  name: string; title: string; email: string; phone: string; location: string;
  postcode: string;
  website: string; linkedin: string; github: string; photo: string;
  dob: string; nationality: string; licence: string;
}
/** The cover letter that goes with a resume. The name and contact details come from the resume. */
export interface Letter {
  job: string; company: string; manager: string; place: string; date: string; greeting: string;
  /** One paragraph per line. Empty lines are only for reading. */
  body: string;
  closing: string;
  /** Multiplier on its own text size, apart from the resume's. */
  size: number;
}
export interface ResumeData { basics: Basics; sections: Section[]; letter?: Letter }

export type FontId = "sans" | "modern" | "geometric" | "humanist" | "serif" | "elegant" | "mono";
export type PhotoShape = "circle" | "rounded" | "square" | "off";
export type Align = "left" | "center" | "right";
export interface Design {
  template: string;
  accent: string;
  font: FontId;
  /** Multiplier on the base text size. */
  scale: number;
  /** Multiplier on vertical gaps. */
  spacing: number;
  /** Left out until chosen: then the template decides. */
  photo?: PhotoShape;
  /** Where the photo and the name were moved to. Left out until moved: then the template decides. */
  photoAt?: { x: Align; y: number; below?: boolean };
  textAt?: { x: Align; y: number };
  /** Left, centre or right for the text of a section, by its id. */
  align?: Record<string, Align>;
}
export interface Resume { id: string; name: string; updatedAt: number; design: Design; data: ResumeData }

type Field = keyof Omit<Item, "id">;
export const SECTION_META: Record<SectionType, { title: string; itemName: string; fields: Partial<Record<Field, string>> }> = {
  summary: { title: "Summary", itemName: "summary", fields: { text: "Two or three sentences about you" } },
  experience: { title: "Experience", itemName: "job", fields: { title: "Job title", subtitle: "Company", location: "Location", start: "Start", end: "End", text: "What you did, one point per line" } },
  education: { title: "Education", itemName: "course", fields: { title: "Degree", field: "Field of study", subtitle: "School or university", location: "Location", start: "Start", end: "End", text: "Grade, coursework or awards, one per line" } },
  projects: { title: "Projects", itemName: "project", fields: { title: "Project name", subtitle: "Tech or role", url: "Link", start: "Start", end: "End", text: "What it does and what you built, one point per line" } },
  skills: { title: "Skills", itemName: "skill group", fields: { title: "Group (optional)", text: "Skills, separated by commas" } },
  certifications: { title: "Certifications", itemName: "certificate", fields: { title: "Certificate", subtitle: "Issued by", start: "Date", url: "Link" } },
  languages: { title: "Languages", itemName: "language", fields: { title: "Language", subtitle: "Level" } },
  custom: { title: "Custom section", itemName: "entry", fields: { title: "Heading", subtitle: "Subheading", start: "Start", end: "End", url: "Link", text: "Details, one point per line" } },
};

export const uid = () => Math.random().toString(36).slice(2, 10);
export const emptyBasics = (): Basics => ({ name: "", title: "", email: "", phone: "", location: "", postcode: "", website: "", linkedin: "", github: "", photo: "", dob: "", nationality: "", licence: "" });
export const newItem = (p: Partial<Item> = {}): Item => ({ id: uid(), title: "", subtitle: "", field: "", location: "", start: "", end: "", url: "", text: "", ...p });
export const newSection = (type: SectionType, items: Partial<Item>[] = [{}], title?: string): Section => ({
  id: uid(), type, title: title ?? SECTION_META[type].title, visible: true, items: items.map(newItem),
});

/** Fills in fields added since a resume was saved. */
export const normalise = (d: ResumeData): ResumeData => ({ ...d, basics: { ...emptyBasics(), ...d.basics }, sections: d.sections.map((s) => ({ ...s, items: s.items.map((i) => newItem(i)) })) });
export const itemTitle = (i: Item) => [i.title, i.field].filter(Boolean).join(", ");
/** Ready-made phrases carry blanks such as [number]. */
export const BLANK = /\[[^\]\n]{1,40}\]/;

export const splitLines = (t: string) => t.split("\n").map((l) => l.replace(/^\s*[•●▪◦‣*–-]\s+/, "").trim()).filter(Boolean);
export const splitSkills = (t: string) => t.split(/[,;\n•|]/).map((s) => s.trim()).filter(Boolean);
export const dateRange = (i: Item) => [i.start, i.end].filter(Boolean).join(" – ");
export const itemHasContent = (i: Item) => Boolean(i.title || i.subtitle || i.text.trim());

/** Only http(s) links are ever rendered as links: imported files are untrusted. */
export function safeUrl(raw: string): string | undefined {
  const v = raw.trim();
  if (!v || /\s/.test(v)) return undefined;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : undefined;
  } catch { return undefined; }
}
export const prettyUrl = (u: string) => u.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
