import type { Who } from "./sample";
import type { Design, FontId, PhotoShape, SectionType } from "./types";

export const STYLES = ["Modern", "Professional", "Creative", "Student", "Developer"] as const;
export type Style = (typeof STYLES)[number];
export interface Template {
  id: string; name: string; note: string; styles: Style[];
  layout: "single" | "left" | "right";
  header: "plain" | "centered" | "band" | "strip" | "arch" | "card" | "portrait" | "sidebar" | "split";
  heading: "rule" | "caps" | "rail" | "block" | "code" | "plain" | "after" | "over" | "pill" | "mid" | "bar" | "number";
  /** Sidebar fill. */
  side?: "solid" | "tint" | "line" | "dark";
  timeline?: boolean;
  /** The drawing behind the text, and how far round the colour wheel its two other colours are from the accent. */
  art?: "lagoon" | "mosaic" | "botanica" | "poster" | "aurora" | "confetti"; hues?: [number, number];
  /** Room kept free for the drawing at the bottom of every page. */
  foot?: number;
  /** Small symbols beside the contact details. */
  icons?: boolean;
  skills: "text" | "chips" | "soft";
  photo: Exclude<PhotoShape, "off">;
  accent: string; swatches: string[]; font: FontId;
  /** Starting text size and spacing, when 1 is not the best fit. */
  scale?: number; spacing?: number;
  /** Letters in one word that fit across a large name. A longer word makes the name smaller. */
  word?: number;
  /** Which example shows it best. */
  who: Who;
  /** Single column, real reading order: the safest for application software. */
  ats: boolean;
}
/** Sections that go in the narrow column when a template has one. */
export const SIDE_TYPES: SectionType[] = ["skills", "languages", "certifications"];

export const TEMPLATES: Template[] = [
  { id: "horizon", name: "Horizon", note: "Wide colour header with your photo", styles: ["Modern", "Professional"], layout: "right", header: "strip", heading: "after", side: "tint", icons: true, skills: "soft", photo: "circle", accent: "#1d4ed8", swatches: ["#1d4ed8", "#0f766e", "#b4235a", "#6d28d9", "#1f2937"], font: "modern", spacing: 1.2, who: "sales", ats: false },
  { id: "lagoon", name: "Lagoon", note: "Flowing shapes around your photo", styles: ["Creative", "Modern"], layout: "right", header: "plain", heading: "plain", side: "line", icons: true, skills: "soft", photo: "circle", accent: "#0f6f8c", swatches: ["#0f6f8c", "#5b3fb5", "#c2415d", "#1f7a4d", "#27408b"], hues: [180, 40], art: "lagoon", foot: 58, font: "geometric", spacing: 1.2, word: 19, who: "sales", ats: false },
  { id: "atlas", name: "Atlas", note: "Large photo over a dark column", styles: ["Modern", "Creative"], layout: "left", header: "sidebar", heading: "over", side: "dark", icons: true, skills: "soft", photo: "square", accent: "#e4572e", swatches: ["#e4572e", "#0d9488", "#2563eb", "#c026d3", "#b7791f"], font: "geometric", spacing: 1.1, who: "developer", ats: false },
  { id: "mosaic", name: "Mosaic", note: "A strip of geometric tiles", styles: ["Creative", "Student"], layout: "single", header: "portrait", heading: "plain", icons: true, skills: "soft", photo: "square", accent: "#d1432f", swatches: ["#d1432f", "#1f5fbf", "#0f7d6b", "#8a3ea8", "#2b2f3a"], hues: [35, 190], art: "mosaic", font: "modern", spacing: 1.08, word: 19, who: "teacher", ats: true },
  { id: "orbit", name: "Orbit", note: "Curved top, photo in the centre", styles: ["Modern", "Student", "Creative"], layout: "single", header: "arch", heading: "after", icons: true, skills: "soft", photo: "circle", accent: "#6d3bd1", swatches: ["#6d3bd1", "#0e7490", "#d9480f", "#15803d", "#be185d"], font: "geometric", scale: 0.93, spacing: 0.66, who: "student", ats: true },
  { id: "botanica", name: "Botanica", note: "Leaves in the corners, soft paper", styles: ["Creative", "Professional"], layout: "single", header: "centered", heading: "mid", skills: "text", photo: "circle", accent: "#47704f", swatches: ["#47704f", "#a4553a", "#5a5f94", "#9a3f5f", "#5d6354"], hues: [-75, 40], art: "botanica", foot: 40, font: "elegant", scale: 0.98, spacing: 0.95, who: "nurse", ats: true },
  { id: "harbour", name: "Harbour", note: "Rounded colour panel", styles: ["Modern", "Student"], layout: "left", header: "sidebar", heading: "bar", side: "solid", icons: true, skills: "soft", photo: "rounded", accent: "#0f6b5c", swatches: ["#0f6b5c", "#1e40af", "#7c2d12", "#5b21b6", "#334155"], font: "modern", spacing: 1.2, who: "nurse", ats: false },
  { id: "poster", name: "Poster", note: "Huge name with bright rings", styles: ["Creative"], layout: "right", header: "plain", heading: "over", side: "line", skills: "text", photo: "circle", accent: "#e0457b", swatches: ["#e0457b", "#e2622b", "#2f6fde", "#12897b", "#7b4fd6"], hues: [200, 45], art: "poster", font: "geometric", spacing: 1.2, word: 11, who: "developer", ats: false },
  { id: "metro", name: "Metro", note: "Bold labels, easy to scan", styles: ["Modern", "Student"], layout: "single", header: "portrait", heading: "pill", icons: true, skills: "soft", photo: "rounded", accent: "#c2255c", swatches: ["#c2255c", "#1864ab", "#2b8a3e", "#5f3dc4", "#212529"], font: "geometric", scale: 0.97, spacing: 0.82, who: "teacher", ats: true },
  { id: "aurora", name: "Aurora", note: "Soft light, headings at the side", styles: ["Creative", "Modern"], layout: "single", header: "portrait", heading: "rail", skills: "soft", photo: "circle", accent: "#5b50c8", swatches: ["#5b50c8", "#b8447f", "#1c7c8c", "#b5582a", "#3a6ea5"], hues: [70, -70], art: "aurora", font: "modern", spacing: 1.2, word: 19, who: "analyst", ats: true },
  { id: "studio", name: "Studio", note: "Oversized name, plenty of air", styles: ["Creative", "Modern"], layout: "right", header: "split", heading: "over", side: "line", skills: "text", photo: "square", accent: "#d9480f", swatches: ["#d9480f", "#1a1a1a", "#1c7ed6", "#087f5b", "#9c36b5"], font: "geometric", spacing: 1.15, who: "sales", ats: false },
  { id: "prism", name: "Prism", note: "Colour header cut at an angle", styles: ["Creative", "Modern"], layout: "left", header: "band", heading: "bar", side: "tint", icons: true, skills: "soft", photo: "rounded", accent: "#3d3fb0", swatches: ["#3d3fb0", "#a32e5c", "#0d6b66", "#9a4312", "#263242"], hues: [60, -45], font: "geometric", scale: 1.03, spacing: 1.2, word: 20, who: "accountant", ats: false },
  { id: "signal", name: "Signal", note: "Black header with a bright accent", styles: ["Creative", "Developer"], layout: "right", header: "band", heading: "pill", side: "line", icons: true, skills: "chips", photo: "rounded", accent: "#f5b301", swatches: ["#f5b301", "#a3e635", "#22d3ee", "#fb7185", "#f97316"], font: "modern", spacing: 1.2, who: "developer", ats: false },
  { id: "folio", name: "Folio", note: "Numbered sections, like a magazine", styles: ["Creative", "Professional"], layout: "right", header: "plain", heading: "number", side: "line", skills: "text", photo: "square", accent: "#b0472b", swatches: ["#b0472b", "#23483c", "#2f3e75", "#7d2f4f", "#1d1d1f"], font: "elegant", spacing: 1.1, word: 17, who: "teacher", ats: false },
  { id: "pulse", name: "Pulse", note: "Career timeline with a soft column", styles: ["Modern", "Professional"], layout: "left", header: "portrait", heading: "caps", side: "tint", timeline: true, icons: true, skills: "chips", photo: "circle", accent: "#0b7285", swatches: ["#0b7285", "#364fc7", "#a61e4d", "#5c940d", "#495057"], font: "modern", spacing: 1.2, who: "nurse", ats: false },
  { id: "confetti", name: "Confetti", note: "Playful shapes, clear sections", styles: ["Creative", "Student"], layout: "single", header: "portrait", heading: "pill", icons: true, skills: "soft", photo: "circle", accent: "#6741d9", swatches: ["#6741d9", "#d6336c", "#0b7fab", "#2b8a3e", "#d9480f"], hues: [105, 170], art: "confetti", foot: 26, font: "geometric", scale: 0.93, spacing: 0.72, word: 18, who: "student", ats: true },
  { id: "summit", name: "Summit", note: "Formal header for senior roles", styles: ["Professional"], layout: "single", header: "band", heading: "mid", skills: "text", photo: "circle", accent: "#14284b", swatches: ["#14284b", "#3b1f2b", "#1b3a2f", "#2f2f35", "#4a2c17"], font: "elegant", scale: 0.91, spacing: 0.52, who: "accountant", ats: true },
  { id: "linen", name: "Linen", note: "Soft card with elegant type", styles: ["Professional", "Creative"], layout: "single", header: "card", heading: "mid", skills: "text", photo: "circle", accent: "#8a5a3b", swatches: ["#8a5a3b", "#4d6a55", "#5b5f8a", "#8c3f4d", "#3f3f46"], font: "elegant", scale: 0.96, spacing: 0.85, who: "teacher", ats: true },
  { id: "quill", name: "Quill", note: "Bookish serif in two columns", styles: ["Professional"], layout: "left", header: "centered", heading: "rule", side: "line", skills: "text", photo: "rounded", accent: "#6b2737", swatches: ["#6b2737", "#1f3a68", "#2f5d50", "#1d1d1f", "#5b4636"], font: "elegant", scale: 0.98, spacing: 0.9, who: "teacher", ats: false },
  { id: "frame", name: "Frame", note: "Coloured border, tidy inside", styles: ["Creative", "Student"], layout: "single", header: "portrait", heading: "bar", skills: "soft", photo: "square", accent: "#2f6f4f", swatches: ["#2f6f4f", "#3b5bdb", "#c92a2a", "#862e9c", "#343a40"], font: "modern", scale: 0.97, spacing: 0.83, who: "student", ats: true },
  { id: "dispatch", name: "Dispatch", note: "Solid sidebar, strong name", styles: ["Professional", "Modern"], layout: "left", header: "sidebar", heading: "after", side: "solid", icons: true, skills: "text", photo: "circle", accent: "#16405b", swatches: ["#16405b", "#1f5c4a", "#7a2e2e", "#3d3568", "#2b2f36"], font: "sans", scale: 1.03, spacing: 1.2, who: "sales", ats: false },
  { id: "masthead", name: "Masthead", note: "Full-width colour header", styles: ["Professional", "Modern"], layout: "right", header: "band", heading: "plain", side: "tint", icons: true, skills: "chips", photo: "circle", accent: "#c8362c", swatches: ["#c8362c", "#1b5e8c", "#2d6a4f", "#6a3d8f", "#a65b14"], font: "sans", spacing: 1.2, who: "accountant", ats: false },
  { id: "route", name: "Route", note: "Timeline with dated stops", styles: ["Student", "Developer"], layout: "right", header: "portrait", heading: "caps", side: "line", timeline: true, icons: true, skills: "chips", photo: "rounded", accent: "#2456b8", swatches: ["#2456b8", "#c2410c", "#0f766e", "#9d2f63", "#374151"], font: "sans", spacing: 0.95, who: "student", ats: false },
  { id: "campus", name: "Campus", note: "Bold blocks for students", styles: ["Student"], layout: "single", header: "band", heading: "block", icons: true, skills: "chips", photo: "circle", accent: "#5a3e99", swatches: ["#5a3e99", "#0e6ba8", "#b5341f", "#2e7d4f", "#34495e"], font: "humanist", scale: 0.91, spacing: 0.56, who: "student", ats: true },
  { id: "commit", name: "Commit", note: "Monospace, made for developers", styles: ["Developer"], layout: "single", header: "plain", heading: "code", skills: "chips", photo: "rounded", accent: "#1a7f5a", swatches: ["#1a7f5a", "#2456b8", "#b3401e", "#7a3fa0", "#24292f"], font: "mono", spacing: 0.98, who: "developer", ats: true },
  { id: "margin", name: "Margin", note: "Headings in the left margin", styles: ["Professional", "Developer"], layout: "single", header: "split", heading: "rail", skills: "text", photo: "rounded", accent: "#4a6274", swatches: ["#4a6274", "#8a3b2a", "#28666e", "#5c4d7d", "#333333"], font: "humanist", spacing: 1.2, who: "analyst", ats: true },
  { id: "ledger", name: "Ledger", note: "Centred serif classic", styles: ["Professional"], layout: "single", header: "centered", heading: "rule", skills: "text", photo: "circle", accent: "#1d1d1f", swatches: ["#1d1d1f", "#1f3a68", "#6b2737", "#2f5d50", "#5b4636"], font: "serif", scale: 0.97, spacing: 0.82, who: "accountant", ats: true },
  { id: "plainspoken", name: "Plainspoken", note: "Nothing but the words", styles: ["Professional", "Developer"], layout: "single", header: "plain", heading: "caps", skills: "text", photo: "square", accent: "#222222", swatches: ["#222222", "#1f4e79", "#7b2d26", "#3b5d3a", "#5a5a5a"], font: "sans", spacing: 0.95, who: "analyst", ats: true },
];
export const PHOTO_SHAPES: Record<PhotoShape, string> = { circle: "Circle", rounded: "Rounded", square: "Square", off: "No photo" };
export const photoShape = (d: Design): PhotoShape => d.photo ?? getTemplate(d.template).photo;
export const getTemplate = (id: string) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
export const designFor = (id: string): Design => {
  const t = getTemplate(id);
  return { template: t.id, accent: t.accent, font: t.font, scale: t.scale ?? 1, spacing: t.spacing ?? 1 };
};
/** `size` evens out how large each font looks at the same setting. */
export const FONTS: Record<FontId, { name: string; css: string; size: number }> = {
  sans: { name: "IBM Plex Sans", css: "var(--font-plex), Arial, sans-serif", size: 1 },
  modern: { name: "Manrope", css: "var(--font-manrope), Arial, sans-serif", size: 0.97 },
  geometric: { name: "Poppins", css: "var(--font-poppins), Arial, sans-serif", size: 0.92 },
  humanist: { name: "Lato", css: "var(--font-lato), Helvetica, sans-serif", size: 1 },
  serif: { name: "Source Serif", css: "var(--font-source), Georgia, serif", size: 1 },
  elegant: { name: "EB Garamond", css: "var(--font-garamond), Georgia, serif", size: 1.13 },
  mono: { name: "IBM Plex Mono", css: "var(--font-mono), Menlo, monospace", size: 0.915 },
};
