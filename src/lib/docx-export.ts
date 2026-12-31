import { AlignmentType, BorderStyle, Document, ExternalHyperlink, ImageRun, Packer, Paragraph, TabStopType, TextRun } from "docx";
import { headOf } from "./arrange";
import { paragraphs } from "./letter";
import { photoShape } from "./templates";
import { dateRange, itemHasContent, itemTitle, prettyUrl, safeUrl, splitLines, splitSkills, type Align, type Resume } from "./types";

/** An editable, single-column Word version. It carries the content and colour, not the exact layout. `letter` makes the cover letter instead. */
export async function toDocx(r: Resume, letter = false): Promise<Blob> {
  const { basics: b, sections } = r.data;
  const color = r.design.accent.replace("#", "");
  const link = (u: string) => { const href = safeUrl(u); const run = new TextRun({ text: prettyUrl(u), color }); return href ? new ExternalHyperlink({ link: href, children: [run] }) : run; };
  const contact: (TextRun | ExternalHyperlink)[] = [];
  const put = (n: TextRun | ExternalHyperlink) => { if (contact.length) contact.push(new TextRun("  |  ")); contact.push(n); };
  for (const v of [b.email, b.phone, [b.location, b.postcode].filter(Boolean).join(" "), b.dob && `Born ${b.dob}`, b.nationality, b.licence && `Driving licence: ${b.licence}`]) if (v) put(new TextRun(v));
  for (const v of [b.website, b.linkedin, b.github]) if (v) put(link(v));
  // Example portraits are paths, not data, so they never end up in the file.
  const photo = photoShape(r.design) !== "off" && b.photo.startsWith("data:image/jpeg;base64,") ? Uint8Array.from(atob(b.photo.split(",")[1]), (c) => c.charCodeAt(0)) : null;
  // Centred at the top unless the person moved them.
  const to = (x?: Align) => (x ? { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT }[x] : undefined), h = headOf(r.design);
  const top = to(h.placed ? h.text.x : "center"), picture = photo ? [new Paragraph({ alignment: to(r.design.photoAt ? h.photo.x : "center"), spacing: { after: 100 }, children: [new ImageRun({ type: "jpg", data: photo, transformation: { width: 96, height: 96 } })] })] : [];
  const out: Paragraph[] = [
    ...(h.photo.below ? [] : picture),
    new Paragraph({ alignment: top, children: [new TextRun({ text: b.name, bold: true, size: 40, color })] }),
    ...(b.title ? [new Paragraph({ alignment: top, children: [new TextRun({ text: b.title, size: 24 })] })] : []),
    ...(contact.length ? [new Paragraph({ alignment: top, spacing: { after: 120 }, children: contact })] : []),
    ...(h.photo.below ? picture : []),
  ];
  const l = r.data.letter;
  if (letter && l) {
    const p = (text: string, after = 160, bold = false, tint?: string) => out.push(new Paragraph({ spacing: { after }, children: [new TextRun({ text, bold, color: tint })] }));
    if (l.date) p(l.date, 200);
    const to = [l.manager, l.company, l.place].filter(Boolean); to.forEach((x, i) => p(x, i === to.length - 1 ? 200 : 0));
    if (l.job) p(l.job, 160, true, color);
    for (const x of [l.greeting, ...paragraphs(l.body)]) if (x) p(x);
    if (l.closing) p(l.closing, 240);
    if (b.name) p(b.name, 0, true);
  }
  for (const s of letter ? [] : sections.filter((x) => x.visible)) {
    const items = s.items.filter(itemHasContent);
    if (!items.length) continue;
    const alignment = to(r.design.align?.[s.id]);
    out.push(new Paragraph({ alignment, heading: "Heading2", keepNext: true, spacing: { before: 240, after: 80 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color, space: 2 } }, children: [new TextRun({ text: s.title, bold: true, size: 24, color })] }));
    for (const i of items) {
      if (s.type === "summary") { out.push(new Paragraph({ alignment, text: i.text })); continue; }
      if (s.type === "skills") { out.push(new Paragraph({ alignment, children: [...(i.title ? [new TextRun({ text: `${i.title}: `, bold: true })] : []), new TextRun(splitSkills(i.text).join(", "))] })); continue; }
      out.push(new Paragraph({ alignment, keepNext: true, spacing: { before: 100 }, tabStops: [{ type: TabStopType.RIGHT, position: 9600 }], children: [new TextRun({ text: itemTitle(i), bold: true }), ...(i.subtitle ? [new TextRun(`${i.title ? ", " : ""}${i.subtitle}`)] : []), ...(i.location ? [new TextRun({ text: `, ${i.location}`, color: "555555" })] : []), ...(dateRange(i) ? [new TextRun({ text: `${alignment && alignment !== AlignmentType.LEFT ? "  |  " : "\t"}${dateRange(i)}`, color: "555555" })] : [])] }));
      if (i.url) out.push(new Paragraph({ alignment, children: [link(i.url)] }));
      for (const l of splitLines(i.text)) out.push(new Paragraph({ alignment, text: l, bullet: { level: 0 } }));
    }
  }
  return Packer.toBlob(new Document({
    title: letter ? `${r.name} cover letter` : r.name, styles: { default: { document: { run: { font: "Calibri", size: 21 } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 900, bottom: 900, left: 1130, right: 1130 } } }, children: out }],
  }));
}
