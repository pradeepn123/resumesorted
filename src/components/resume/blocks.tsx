import { createContext, useContext, useState, type CSSProperties, type ReactNode } from "react";
import type { Spot } from "@/lib/edit-text";
import { headOf } from "@/lib/arrange";
import { paragraphs } from "@/lib/letter";
import { photoShape, SIDE_TYPES, type Template } from "@/lib/templates";
import { dateRange, itemHasContent, itemTitle, prettyUrl, safeUrl, splitLines, splitSkills, type Basics, type Item, type Resume, type Section } from "@/lib/types";

export interface Block { key: string; section: string; keep: boolean; node: ReactNode; /** What it moves with, when that is not its section. */ part?: string }

/** Off inside small previews, which are often links themselves: HTML does not allow a link in a link. */
export const LinksOn = createContext(true);
function A({ href, children }: { href: string; children: ReactNode }) {
  if (!useContext(LinksOn)) return <span>{children}</span>;
  return href.startsWith("mailto:") ? <a href={href}>{children}</a> : <a href={href} target="_blank" rel="noreferrer">{children}</a>;
}
const Link = ({ url, children }: { url: string; children?: ReactNode }) => {
  const href = safeUrl(url), text = children ?? prettyUrl(url);
  return href ? <A href={href}>{text}</A> : <>{text}</>;
};

const ICONS = {
  mail: "M3 6h18v12H3zM3 7l9 7 9-7", phone: "M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z", pin: "M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z",
  link: "M10 14a4 4 0 0 0 6 .500l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6-.500l-3 3a4 4 0 0 0 6 6l1-1", person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
};
/** Set only around the page in the editor: text there can be typed over. */
export const EditOn = createContext<((s: Spot, value: string) => void) | null>(null);
function T({ v, spot }: { v: string; spot: Spot }) {
  const save = useContext(EditOn), [n, setN] = useState(0);
  if (!save) return <>{v}</>;
  return <bdi key={n} className="rz-edit" contentEditable="plaintext-only" suppressContentEditableWarning tabIndex={-1} spellCheck
    onKeyDown={(e) => { if (e.key === "Escape") e.currentTarget.textContent = v; if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); e.currentTarget.blur(); } }}
    onBlur={(e) => { const t = (e.currentTarget.textContent ?? "").replace(/\s+/g, " ").trim(); setN(n + 1); if (t !== v) save(spot, t); }}>{v}</bdi>;
}
const contactList = (b: Basics, icons?: boolean) => ([
  ["mail", b.email && <A href={`mailto:${b.email}`}>{b.email}</A>],
  ["phone", b.phone],
  ["pin", [b.location, b.postcode].filter(Boolean).join(" ")],
  ...[b.website, b.linkedin, b.github].map((u) => ["link", u && <Link url={u} />] as const),
  ["person", b.dob && `Born ${b.dob}`],
  ["person", b.nationality],
  ["person", b.licence && `Driving licence: ${b.licence}`],
] as [keyof typeof ICONS, ReactNode][]).filter(([, v]) => v).map(([k, v]) => <>{icons && <svg className="rz-icon" viewBox="0 0 24 24" aria-hidden><path d={ICONS[k]} /></svg>}<span>{v}</span></>);

const Name = ({ b, t }: { b: Basics; t: Template }) => (
  <>
    <div className={`rz-name${b.name ? "" : " rz-ghost"}`} style={{ "--rz-fit": Math.min(1, (t.word ?? 99) / Math.max(1, ...b.name.split(/\s+/).map((w) => w.length))) } as CSSProperties}>{b.name ? <T v={b.name} spot={{ at: "basics", key: "name" }} /> : "Your name"}</div>
    {b.title && <div className="rz-role"><T v={b.title} spot={{ at: "basics", key: "title" }} /></div>}
  </>
);
const hasPhoto = (r: Resume) => Boolean(r.data.basics.photo) && photoShape(r.design) !== "off";
// eslint-disable-next-line @next/next/no-img-element
const Photo = ({ r }: { r: Resume }) => (hasPhoto(r) ? <img data-part="photo" draggable={false} className={`rz-photo rz-ph-${photoShape(r.design)}`} src={r.data.basics.photo} alt="" /> : null);

export function Header({ r, t }: { r: Resume; t: Template }) {
  const b = r.data.basics;
  if (t.header === "sidebar") return null;
  const h = headOf(r.design), at = hasPhoto(r) ? `${h.photo.x}${h.photo.x === "center" && h.photo.below ? " rz-below" : ""}` : "none", low = Math.max(0, hasPhoto(r) ? h.photo.y : 0, h.text.y);
  return (
    <header className={`rz-header rz-h-${t.header}${h.placed ? ` rz-placed rz-at-${at} rz-tx-${h.text.x}` : ""}`} style={h.placed ? { "--py": `${h.photo.y}px`, "--ty": `${h.text.y}px` } as CSSProperties : undefined}>
      <Photo r={r} />
      <div className="rz-id" data-part="text"><Name b={b} t={t} /></div>
      <div className="rz-contact" data-part="text">{contactList(b, t.icons).map((c, i) => <span key={i}>{c}</span>)}</div>
      {h.placed && low > 0 && t.header !== "strip" && <div className="rz-low" style={{ height: low }} />}
    </header>
  );
}

function entryBlocks(s: Section, i: Item, t: Template, side: boolean, first: boolean): Block[] {
  const slim = s.type === "certifications" && !side;
  const lines = splitLines(i.text), dates = dateRange(i), tl = t.timeline && !side;
  const at = (key: "title" | "field" | "subtitle" | "location" | "text", line?: number): Spot => ({ at: "item", section: s.id, id: i.id, key, line });
  const sub = i.subtitle && <T v={i.subtitle} spot={at("subtitle")} />;
  const wrap = (n: ReactNode, head: boolean) => tl
    ? <div className={`rz-tl${head ? " rz-tl-head" : ""}`}><div className="rz-tl-date">{head ? dates : ""}</div><div className="rz-tl-body">{n}</div></div>
    : n;
  const head = (
    <div className={`rz-entry${slim ? " rz-slim" : ""}${first ? " rz-first" : ""}`}>
      <div className="rz-row"><span><span className="rz-title">{i.title && <T v={i.title} spot={at("title")} />}{i.title && i.field && ", "}{i.field && <T v={i.field} spot={at("field")} />}{!itemTitle(i) && sub}</span>{slim && i.title && i.subtitle && <>, {sub}</>}</span>{!tl && dates && <span className="rz-date">{dates}</span>}</div>
      {((i.title && i.subtitle && !slim) || i.location || i.url) && (
        <div className="rz-sub">
          {i.title && i.subtitle && !slim && <span>{sub}</span>}{i.location && <span><T v={i.location} spot={at("location")} /></span>}{i.url && <span><Link url={i.url} /></span>}
        </div>
      )}
    </div>
  );
  return [
    { key: `${i.id}-h`, section: s.id, keep: lines.length > 0, node: wrap(head, true) },
    ...lines.map((l, n) => ({ key: `${i.id}-${n}`, section: s.id, keep: false, node: wrap(<div className="rz-bullet"><T v={l} spot={at("text", n)} /></div>, false) })),
  ];
}

function sectionBlocks(s: Section, t: Template, side: boolean, n?: number): Block[] {
  const items = s.items.filter(itemHasContent);
  if (!s.visible || !items.length) return [];
  const out: Block[] = [{ key: `${s.id}-t`, section: s.id, keep: true, node: <h2 className={`rz-heading rz-hd-${side ? `side rz-hds-${t.heading}` : t.heading}`} data-n={t.heading === "number" && !side ? n : undefined}><span><T v={s.title} spot={{ at: "section", id: s.id }} /></span></h2> }];
  const push = (key: string, node: ReactNode) => out.push({ key, section: s.id, keep: false, node });
  if (s.type === "summary") items.forEach((i) => i.text.split("\n").filter((x) => x.trim()).forEach((p, n) => push(`${i.id}-${n}`, <p className="rz-p"><T v={p} spot={{ at: "item", section: s.id, id: i.id, key: "text", line: n }} /></p>)));
  else if (s.type === "skills") items.forEach((i) => push(i.id, (
    <div className={`rz-skills rz-sk-${t.skills === "text" ? "text" : `chips rz-sk-${t.skills}`}${side ? " rz-stack" : ""}`}>
      {i.title && <span className="rz-group"><T v={i.title} spot={{ at: "item", section: s.id, id: i.id, key: "title" }} /></span>}
      <span className="rz-skill-list">{t.skills !== "text" ? splitSkills(i.text).map((x, n) => <span className="rz-chip" key={n}>{x}</span>) : <T v={splitSkills(i.text).join(", ")} spot={{ at: "item", section: s.id, id: i.id, key: "text" }} />}</span>
    </div>
  )));
  else if (s.type === "languages") {
    if (side) items.forEach((i) => push(i.id, <div className="rz-row rz-lang"><span>{i.title}</span><span className="rz-date">{i.subtitle}</span></div>));
    else push(`${s.id}-l`, <p className="rz-p">{items.map((i) => (i.subtitle ? `${i.title} (${i.subtitle})` : i.title)).join(", ")}</p>);
  } else items.forEach((i, n) => out.push(...entryBlocks(s, i, t, side, n === 0)));
  return out;
}

/** The name, photo and contact details, for templates that keep them in the columns. */
function topBlocks(r: Resume, t: Template): { main: Block[]; side: Block[] } {
  const b = r.data.basics, main: Block[] = [], side: Block[] = [], h = headOf(r.design);
  if (t.header === "sidebar") {
    main.push({ key: "name", section: "basics", part: "text", keep: false, node: <div className={`rz-h-main rz-al-${h.text.x}`} style={h.text.y ? { paddingTop: h.text.y } : undefined}><Name b={b} t={t} /></div> });
    if (hasPhoto(r)) side.push({ key: "photo", section: "basics", part: "photo", keep: false, node: h.placed && r.design.photoAt ? <div className={`rz-spot rz-spot-${h.photo.x}`} style={{ paddingTop: h.photo.y }}><Photo r={r} /></div> : <Photo r={r} /> });
    const c = contactList(b, t.icons);
    if (c.length) side.push(
      { key: "contact-t", section: "basics", part: "contact", keep: true, node: <h2 className={`rz-heading rz-hd-side rz-hds-${t.heading}`}><span>Contact</span></h2> },
      ...c.map((n, i) => ({ key: `contact-${i}`, section: "basics", part: "contact", keep: false, node: <div className="rz-cline">{n}</div> })),
    );
  }
  return { main, side };
}
/** Letters read across the page, so only a column that holds the photo and contact details stays. */
export const letterLook = (t: Template): Template => (t.header === "sidebar" ? t : { ...t, layout: "single" });
export function letterBlocks(r: Resume, t: Template): { main: Block[]; side: Block[] } {
  const { main, side } = topBlocks(r, t), l = r.data.letter, body = paragraphs(l?.body ?? "");
  const push = (key: string, node: ReactNode, keep = false) => main.push({ key: `letter-${key}`, section: `letter-${key.split("-")[0]}`, keep, node });
  if (l?.date) push("date", <p className="rz-l-date">{l.date}</p>, true);
  const to = [l?.manager, l?.company, l?.place].filter(Boolean);
  if (to.length) push("to", <div className="rz-l-to">{to.map((x, i) => <p key={i} className={i ? undefined : "rz-title"}>{x}</p>)}</div>, true);
  if (l?.job) push("job", <p className="rz-l-job">{l.job}</p>, true);
  if (l?.greeting) push("greeting", <p className="rz-l-p">{l.greeting}</p>, true);
  if (body.length) body.forEach((p, i) => push(`body-${i}`, <p className="rz-l-p">{p}</p>)); else push("body", <p className="rz-l-p rz-ghost">Your letter appears here as you write it.</p>);
  push("closing", <div className="rz-l-end">{l?.closing && <p>{l.closing}</p>}<p className="rz-l-sign">{r.data.basics.name}</p></div>);
  return { main, side };
}
export function buildBlocks(r: Resume, t: Template): { main: Block[]; side: Block[] } {
  const two = t.layout !== "single", { main, side } = topBlocks(r, t);
  let n = 1;
  for (const s of r.data.sections) {
    const aside = two && SIDE_TYPES.includes(s.type), made = sectionBlocks(s, t, aside, n);
    if (made.length && !aside) n++;
    (aside ? side : main).push(...made);
  }
  return { main, side };
}
