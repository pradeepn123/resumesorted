import JSZip from "jszip";
import mammoth from "mammoth";
import { getDocumentProxy, getResolvedPDFJS } from "unpdf";
import WordExtractor from "word-extractor";
import type { Box, FileFacts, FilePage, Line } from "../file-facts";
import type { ResumeData } from "../types";
import { headingType, isContactHeading, structureResume } from "./structure";
import { isLinkedIn, readLinkedIn } from "./linkedin";
import { parseWorkbook } from "./sheet";
import { decode, plainMarkdown } from "./text";

export const MAX_BYTES = 4 * 1024 * 1024;
/** Problems worth telling the person about, in words they can act on. */
export class ImportError extends Error {}

interface Piece { s: string; x: number; y: number; w: number; h: number }

function linesFrom(pieces: Piece[]): string[] {
  const rows: Piece[][] = [];
  for (const p of [...pieces].sort((a, b) => b.y - a.y || a.x - b.x)) {
    const row = rows[rows.length - 1];
    if (row && Math.abs(row[0].y - p.y) < Math.max(2.5, p.h * 0.4)) row.push(p); else rows.push([p]);
  }
  return rows.map((r) => {
    r.sort((a, b) => a.x - b.x);
    let out = "", end = r[0].x;
    for (const p of r) {
      const gap = p.x - end;
      if (out) out += gap > p.h * 1.2 ? "\t" : gap > p.h * 0.12 && !out.endsWith(" ") ? " " : "";
      out += p.s; end = p.x + p.w;
    }
    return out.replace(/ +/g, " ").trim();
  });
}

const isHeading = (s: string) => Boolean(headingType(s)) || isContactHeading(s);
const chars = (ps: Piece[]) => ps.reduce((n, p) => n + p.s.length, 0);

/** Headings set in the left margin, level with their text and sometimes on two lines. */
function readRail(pieces: Piece[], width: number): string[] | null {
  for (let x = width * 0.14; x <= width * 0.4; x += 3) {
    const rail = pieces.filter((p) => p.x + p.w <= x), body = pieces.filter((p) => p.x > x);
    if (!rail.length || chars(rail) > chars(pieces) * 0.15) continue;
    const groups: { y: number; s: string; h: number; last: number }[] = [];
    for (const p of [...rail].sort((a, b) => b.y - a.y || a.x - b.x)) {
      const g = groups[groups.length - 1];
      if (g && g.last - p.y < p.h * 1.7) { g.s += ` ${p.s}`; g.last = p.y; } else groups.push({ y: p.y, last: p.y, s: p.s, h: p.h });
    }
    const heads = groups.filter((g) => isHeading(g.s.replace(/\s+/g, " ").trim()));
    // Every heading needs text beside it; otherwise this is an ordinary single column.
    if (heads.length < 2 || heads.length < groups.length * 0.6 || !heads.every((g) => body.some((p) => Math.abs(p.y - g.y) < g.h * 1.3))) continue;
    const crossing = pieces.filter((p) => p.x <= x && p.x + p.w > x);
    const top = heads[0].y + heads[0].h * 0.9;
    if (crossing.some((p) => p.y < top)) continue;
    const out = linesFrom(pieces.filter((p) => p.y > top));
    heads.forEach((g, n) => {
      const hi = n ? g.y + g.h * 0.9 : top, lo = heads[n + 1] ? heads[n + 1].y + heads[n + 1].h * 0.9 : -Infinity;
      out.push(g.s.replace(/\s+/g, " ").trim(), ...linesFrom(body.filter((p) => p.y <= hi && p.y > lo)));
    });
    return out;
  }
  return null;
}

/** Two-column pages have an empty vertical strip; reading straight across would mix the columns. */
export function readPage(pieces: Piece[], width: number): { main: string[]; side: string[]; split?: number } {
  const straight = () => ({ main: linesFrom(pieces), side: [] });
  if (chars(pieces) < 200) return straight();
  const rail = readRail(pieces, width);
  if (rail) return { main: rail, side: [] };
  // Whatever sits above the first heading is a header, read straight across.
  const firstHead = pieces.filter((p) => isHeading(p.s.trim())).sort((a, b) => b.y - a.y)[0];
  const top = firstHead ? firstHead.y + firstHead.h : Infinity;
  const header = pieces.filter((p) => p.y > top), body = pieces.filter((p) => p.y <= top), total = chars(body);
  let best: { x: number; cross: Piece[]; score: number } | null = null;
  for (let x = width * 0.22; x <= width * 0.78; x += 3) {
    const cross = body.filter((p) => p.x < x - 1 && p.x + p.w > x + 1);
    const left = chars(body.filter((p) => p.x + p.w <= x + 1)), right = chars(body.filter((p) => p.x >= x - 1));
    const score = chars(cross) / total;
    if (Math.min(left, right) < total * 0.07 || score > 0.05) continue;
    if (!best || score < best.score) best = { x, cross, score };
  }
  if (!best) return straight();
  const { x, cross } = best;
  const left = body.filter((p) => !cross.includes(p) && p.x < x - 1), right = body.filter((p) => !cross.includes(p) && p.x >= x - 1);
  // Right-aligned dates leave a strip too, but a real column has a heading of its own.
  if (![left, right].every((c) => linesFrom(c).some(isHeading))) return straight();
  const size = (ps: Piece[]) => Math.max(0, ...ps.map((p) => p.h));
  // The column with the larger type holds the name; failing that, the one with more text leads.
  const rightLeads = Math.abs(size(left) - size(right)) > 3 ? size(right) > size(left) : chars(right) > chars(left);
  const [a, b] = rightLeads ? [right, left] : [left, right];
  return { main: [...linesFrom(header), ...linesFrom(cross), ...linesFrom(a)], side: linesFrom(b), split: Math.min(...right.map((p) => p.x)) };
}

/** Runs of text on one level, with a new box wherever there is a wide gap. */
function boxes(pieces: Piece[], height: number): Line[] {
  const out: (Line & { base: number })[] = [];
  for (const p of [...pieces].sort((a, b) => b.y - a.y || a.x - b.x)) {
    const l = out.findLast((o) => Math.abs(o.base - p.y) < Math.max(2, p.h * 0.3) && p.x >= o.x && p.x - (o.x + o.w) < p.h * 1.2);
    if (l) { l.text += (p.x - (l.x + l.w) > p.h * 0.12 && !l.text.endsWith(" ") ? " " : "") + p.s; l.w = Math.max(l.w, p.x + p.w - l.x); l.h = Math.max(l.h, p.h); l.y = Math.min(l.y, height - p.y - p.h * 0.8); }
    else out.push({ text: p.s, x: p.x, y: height - p.y - p.h * 0.8, w: p.w, h: p.h, base: p.y });
  }
  const r = (n: number) => Math.round(n * 10) / 10;
  return out.map(({ text, x, y, w, h }) => ({ text: text.trim(), x: r(x), y: r(y), w: r(w), h: r(h) })).slice(0, 600);
}
type PdfPage = Awaited<ReturnType<Awaited<ReturnType<typeof getDocumentProxy>>["getPage"]>>;
/** Follows the page's drawing steps to find where each picture lands. */
async function picturesOn(page: PdfPage, height: number): Promise<Box[]> {
  const { OPS } = await getResolvedPDFJS(), list = await page.getOperatorList(), stack: number[][] = [], out: Box[] = [];
  let m = [1, 0, 0, 1, 0, 0];
  const times = (a: number[], b: number[]) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  list.fnArray.forEach((f, i) => {
    const args = list.argsArray[i] as unknown[];
    if (f === OPS.save) stack.push(m);
    else if (f === OPS.restore) m = stack.pop() ?? m;
    else if (f === OPS.transform) m = times(m, [...(args as number[])]);
    else if (f === OPS.paintFormXObjectBegin) { stack.push(m); if (args?.[0]) m = times(m, [...(args[0] as number[])]); }
    else if (f === OPS.paintFormXObjectEnd) m = stack.pop() ?? m;
    else if (f === OPS.paintImageXObject || f === OPS.paintInlineImageXObject) {
      const xs = [m[4], m[4] + m[0], m[4] + m[2], m[4] + m[0] + m[2]], ys = [m[5], m[5] + m[1], m[5] + m[3], m[5] + m[1] + m[3]], x = Math.min(...xs), y = Math.max(...ys);
      out.push({ x, y: height - y, w: Math.max(...xs) - x, h: y - Math.min(...ys) });
    }
  });
  return out.slice(0, 40);
}

interface Read { text: string; facts: Partial<FileFacts> }
async function fromPdf(buf: Uint8Array, look: boolean): Promise<Read> {
  let pdf;
  try { pdf = await getDocumentProxy(buf); }
  catch (e) {
    if (/password/i.test(String(e))) throw new ImportError("This PDF is password-protected. Save a copy without the password and try again.");
    throw new ImportError("This PDF could not be opened. It may be damaged; try exporting it again.");
  }
  const main: string[] = [], side: string[] = [], pages: FilePage[] = [], links: string[] = [];
  for (let n = 1; n <= Math.min(pdf.numPages, 12); n++) {
    const page = await pdf.getPage(n);
    const { items } = await page.getTextContent();
    const pieces = items.flatMap((i) => ("str" in i && i.str.trim() ? [{ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: Math.hypot(i.transform[2], i.transform[3]) || 10 }] : []));
    const { width: w, height: h } = page.getViewport({ scale: 1 }), read = readPage(pieces, w);
    if (look && pages.length < 6) {
      // A page that cannot be examined closely still counts for its text.
      let pictures: Box[] = [];
      try { pictures = await picturesOn(page, h); for (const a of await page.getAnnotations()) if (typeof a.url === "string" && /^https?:/i.test(a.url)) links.push(a.url); } catch { /* text only */ }
      pages.push({ w, h, lines: boxes(pieces, h), pictures, split: read.split ?? null });
    }
    main.push(...read.main); side.push(...read.side);
  }
  // Page numbers would otherwise end up inside the last job on each page.
  const text = [...main, ...side].filter((l) => !/^page \d+ (of|\/) \d+$/i.test(l.trim())).join("\n");
  if (text.replace(/\s/g, "").length < 40) throw new ImportError("This PDF has no readable text, so it is probably a scan or a photo. Upload the Word version, or paste the text instead.");
  return { text, facts: { pageCount: pdf.numPages, pages, links, columns: pages.some((p) => p.split !== null), pictures: pages.reduce((n, p) => n + p.pictures.length, 0) } };
}

const inside = (xml: string) => xml.replace(/<\/w:p>/g, " ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
async function docxFacts(buf: Uint8Array): Promise<Partial<FileFacts>> {
  const zip = await JSZip.loadAsync(buf), open = async (n: string) => (await zip.file(n)?.async("string")) ?? "";
  const body = await open("word/document.xml"), rels = await open("word/_rels/document.xml.rels"), edges = await Promise.all(Object.keys(zip.files).filter((n) => /^word\/(header|footer)\d*\.xml$/.test(n)).map(open));
  const count = (re: RegExp) => (body.match(re) ?? []).length;
  return {
    pageCount: Number((await open("docProps/app.xml")).match(/<Pages>(\d+)</)?.[1]) || null,
    tables: count(/<w:tbl>/g), textBoxes: count(/<wps:txbx[ >]/g) || count(/<v:textbox[ >]/g), columns: /<w:cols [^>]*w:num="[2-9]"/.test(body), pictures: count(/<pic:pic[ >]/g) || count(/<v:imagedata[ >]/g),
    margin: inside(edges.join(" ")), links: [...rels.matchAll(/Target="(https?:[^"]+)"/g)].map((m) => m[1]),
  };
}

async function fromDocx(buf: Uint8Array): Promise<string> {
  const { value } = await mammoth.convertToHtml({ buffer: Buffer.from(buf) }, { convertImage: mammoth.images.imgElement(async () => ({ src: "" })) });
  return value
    .replace(/<br\s*\/?>/g, "\n").replace(/<li>/g, "\n• ").replace(/<\/t[dh]>/g, "\t").replace(/<\/p><\/?(?=t)/g, "")
    .replace(/<\/(p|h\d|tr|li|ul|ol)>/g, "\n").replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
}

const NAME = /^\p{Lu}[\p{L}.'-]*(\s+\p{Lu}[\p{L}.'-]*){1,4}$/u;
/** Many Word resumes keep the name and contact details in the page header, which the text reader skips. */
async function withHeader(buf: Uint8Array, body: string): Promise<string> {
  const zip = await JSZip.loadAsync(buf), from = async (kind: string) => {
    const xml = await Promise.all(Object.keys(zip.files).filter((n) => new RegExp(`^word/${kind}\\d*\\.xml$`).test(n)).map((n) => zip.file(n)!.async("string")));
    // Text boxes are stored twice, the second time for old versions of Word.
    return xml.flatMap((x) => x.replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, "").replace(/<w:instrText[\s\S]*?<\/w:instrText>/g, "").replace(/<w:(tab|br)\s*\/>|<\/w:tc>/g, "\t").split("</w:p>"))
      .map((l) => l.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&").trim());
  };
  const head = await from("header");
  if (!/@/.test(body) && !head.some((l) => /@/.test(l))) head.push(...(await from("footer")).filter((l) => /@/.test(l)));
  const lines = [...new Set(head)].filter((l) => l && !body.includes(l) && !/^(page\b.*|[\d\s/|-]+|curriculum vitae|cv|r[eé]sum[eé])$/i.test(l));
  if (!lines.length) return body;
  const own = body.split("\n"), first = own.findIndex((l) => l.trim());
  // The name comes first, whether it is in the header or on the page.
  const at = NAME.test(lines[0]) || first < 0 || isHeading(own[first].trim()) ? 0 : first + 1;
  return [...own.slice(0, at), ...lines, ...own.slice(at)].join("\n");
}

const blank = (kind: string, bytes: number): FileFacts => ({ kind, bytes, pageCount: null, pages: [], tables: 0, textBoxes: 0, columns: false, pictures: 0, margin: "", links: [], text: [] });
/** Reads a resume. With `look`, also reports how the file itself is built. */
export async function readFile(name: string, buf: Uint8Array, look = true): Promise<{ data: ResumeData; facts: FileFacts }> {
  const ext = name.toLowerCase().split(".").pop() ?? "", facts = blank(ext, buf.length);
  if (!buf.length) throw new ImportError("This file is empty.");
  if (buf.length > MAX_BYTES) throw new ImportError("This file is larger than 4 MB. Remove large images and try again.");
  const use = (text: string, full = text) => { facts.text = text.split("\n").map((l) => l.replace(/\t/g, "   ").trim()).filter(Boolean).slice(0, 500); return (isLinkedIn(full) && readLinkedIn(full)) || structureResume(full); };
  let data: ResumeData;
  try {
    switch (ext) {
      case "pdf": { const r = await fromPdf(buf, look); Object.assign(facts, r.facts); data = use(r.text); break; }
      case "docx": { const body = await fromDocx(buf); data = use(body, await withHeader(buf, body)); } if (look) Object.assign(facts, await docxFacts(buf)); break;
      case "doc": data = use((await new WordExtractor().extract(Buffer.from(buf))).getBody()); break;
      case "xlsx": case "xls": case "ods": data = parseWorkbook(buf); break;
      // Some programs name a workbook .csv; those start with "PK".
      case "csv": data = parseWorkbook(buf[0] === 0x50 && buf[1] === 0x4b ? buf : decode(buf)); break;
      case "txt": data = use(decode(buf)); break;
      case "md": data = use(plainMarkdown(decode(buf))); break;
      default: throw new ImportError("That file type is not supported. Use PDF, DOCX, DOC, XLSX, XLS, CSV or TXT.");
    }
  } catch (e) {
    if (e instanceof ImportError) throw e;
    throw new ImportError("This file could not be read. It may be damaged or saved with the wrong extension.");
  }
  if (!data.sections.length && !data.basics.name && !data.basics.email) throw new ImportError("No resume content was found in this file.");
  return { data, facts };
}
export const parseFile = async (name: string, buf: Uint8Array) => (await readFile(name, buf, false)).data;
