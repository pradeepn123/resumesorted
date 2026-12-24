"use client";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowLeft, Check, ChevronRight, Eye, EyeOff, GripVertical, Lightbulb, Pencil, Plus, Trash2 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import type { Check as Tip } from "@/lib/check";
import { itemHasContent, newItem, newSection, SECTION_META, SECTION_TYPES, type Basics, type Item, type ResumeData, type Section, type SectionType } from "@/lib/types";
import { DEGREES, EXTRAS, LEVELS } from "@/lib/phrases";
import { AiHelp } from "./AiHelp";
import { DateField } from "./DateField";
import { ExampleNote } from "./ExampleNote";
import { Field } from "./Fields";
import { PhotoField } from "./PhotoField";
import { Phrases } from "./Phrases";

type Edit = (fn: (d: ResumeData) => ResumeData) => void;

function useSort<T extends { id: string }>(list: T[], onMove: (l: T[]) => void) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onMove(arrayMove(list, list.findIndex((x) => x.id === active.id), list.findIndex((x) => x.id === over.id)));
  };
  return { sensors, onDragEnd, collisionDetection: closestCenter, id: useId() };
}
function Sortable({ id, label, children }: { id: string; label: string; children: (handle: ReactNode) => ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={isDragging ? "relative z-10 opacity-80" : ""}>
      {children(<button type="button" className="icon-btn !w-7 pointer-coarse:!w-9 cursor-grab touch-none" aria-label={`Move ${label}`} {...attributes} {...listeners}><GripVertical className="size-[18px]" /></button>)}
    </div>
  );
}

function ItemForm({ item, type, set, job, section }: { section: string; item: Item; type: SectionType; set: (p: Partial<Item>) => void; job: string }) {
  const f = SECTION_META[type].fields, ranged = Boolean(f.start && f.end);
  const present = /^(present|current|now)$/i.test(item.end);
  const text = (k: "title" | "field" | "subtitle" | "location" | "url", list?: string[]) => f[k] && <Field key={k} label={f[k]!} value={item[k]} onChange={(v) => set({ [k]: v })} wide={type === "skills"} list={list} />;
  return (
    <div className="grid grid-cols-2 gap-3">
      {text("title", type === "education" ? DEGREES : undefined)}{text("field")}{text("subtitle", type === "languages" ? LEVELS : undefined)}{text("location")}{text("url")}
      {f.start && <DateField label={f.start} value={item.start} onChange={(start) => set({ start })} />}
      {f.end && <DateField label={f.end} value={present ? "" : item.end} disabled={present} onChange={(end) => set({ end })} />}
      {ranged && type !== "custom" && <label className="col-span-2 flex items-center gap-2.5"><input type="checkbox" className="size-5 accent-ink" checked={present} onChange={(e) => set({ end: e.target.checked ? "Present" : "" })} />{type === "experience" ? "I work here now" : type === "education" ? "I study here now" : "Still working on it"}</label>}
      {f.text && <Field label={f.text} value={item.text} onChange={(v) => set({ text: v })} rows={type === "skills" ? 2 : 4} />}
      {f.text && <AiHelp kind={type === "summary" || type === "skills" ? type : type === "experience" || type === "projects" ? "points" : "details"} section={section} item={item} job={job} set={(t) => set({ text: t })} />}
      {f.text && type !== "custom" && type !== "education" && <Phrases kind={type === "summary" ? "summary" : type === "skills" ? "skills" : "points"} job={type === "experience" ? item.title || job : job} text={item.text} set={(t) => set({ text: t })} />}
    </div>
  );
}

export function Items({ s, set, job, openFirst }: { s: Section; set: (items: Item[]) => void; job: string; openFirst?: boolean }) {
  const meta = SECTION_META[s.type];
  const [chosen, setOpen] = useState<string | null>("");
  // Until someone closes it, a lone entry is open. That also holds after its example text is cleared.
  const open = s.items.some((i) => i.id === chosen) ? chosen : chosen !== null && (openFirst || s.items.length === 1) ? s.items[0]?.id : null;
  const dnd = useSort(s.items, set);
  const patch = (id: string, p: Partial<Item>) => set(s.items.map((i) => (i.id === id ? { ...i, ...p } : i)));
  if (s.type === "summary") { const i = s.items[0] ?? newItem(); return <ItemForm item={i} type="summary" section={s.title} job={job} set={(p) => set([{ ...i, ...p }])} />; }
  return (
    <div className="space-y-2">
      <DndContext {...dnd}>
        <SortableContext items={s.items} strategy={verticalListSortingStrategy}>
          {s.items.map((i) => {
            const name = i.title || i.subtitle || i.text.slice(0, 40) || `New ${meta.itemName}`, isOpen = open === i.id;
            return (
              <Sortable key={i.id} id={i.id} label={name}>{(handle) => (
                <div className="rounded-2xl border-[1.5px] border-line bg-white">
                  <div className="flex items-center gap-1 px-1.5 py-1.5">
                    {handle}
                    <button type="button" className="min-w-0 flex-1 truncate py-1.5 text-left font-medium" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i.id)}>{name}{i.title && i.subtitle && <span className="font-normal text-soft">, {i.subtitle}</span>}</button>
                    <button type="button" className="icon-btn" aria-label={`Delete ${name}`} onClick={() => set(s.items.filter((x) => x.id !== i.id))}><Trash2 className="size-[17px]" /></button>
                  </div>
                  {isOpen && <div className="border-t border-line p-3"><ItemForm item={i} type={s.type} section={s.title} job={job} set={(p) => patch(i.id, p)} /></div>}
                </div>
              )}</Sortable>
            );
          })}
        </SortableContext>
      </DndContext>
      <button type="button" className="btn w-full border-[1.5px] border-dashed border-ink/35 hover:border-ink hover:bg-white" onClick={() => { const i = newItem(); set([...s.items, i]); setOpen(i.id); }}><Plus className="size-4" />Add {meta.itemName}</button>
    </div>
  );
}

export function BasicsForm({ b, setB, fixedName }: { b: Basics; setB: (k: keyof Basics) => (v: string) => void; fixedName?: string | null }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label="Full name" value={b.name} onChange={setB("name")} autoComplete="name" />
      <Field label="Job title" value={b.title} onChange={setB("title")} autoComplete="organization-title" />
      {fixedName && <p className="col-span-2 -mt-1 text-sm text-soft">You downloaded this resume as {fixedName}. Small corrections to the name are fine, but not another person's name.</p>}
      <Field label="Email" type="email" value={b.email} onChange={setB("email")} autoComplete="email" />
      <Field label="Phone" type="tel" value={b.phone} onChange={setB("phone")} autoComplete="tel" />
      <Field label="City and country" value={b.location} onChange={setB("location")} />
      <Field label="PIN or postcode" value={b.postcode} onChange={setB("postcode")} autoComplete="postal-code" />
      <div className="col-span-2"><PhotoField value={b.photo} onChange={setB("photo")} /></div>
      <Field label="LinkedIn" value={b.linkedin} onChange={setB("linkedin")} placeholder="linkedin.com/in/you" />
      <Field label="GitHub" value={b.github} onChange={setB("github")} placeholder="github.com/you" />
      <Field wide label="Website or portfolio" value={b.website} onChange={setB("website")} autoComplete="url" />
      <details className="col-span-2 rounded-2xl bg-sand/60 px-4 py-3" open={Boolean(b.dob || b.nationality || b.licence) || undefined}>
        <summary className="cursor-pointer py-2 font-semibold text-brand">Personal details</summary>
        <p className="mb-3 mt-1 text-[15px] text-soft">Leave these empty unless the employer asks. In many countries they are best kept off a resume.</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date of birth" value={b.dob} onChange={setB("dob")} placeholder="12 May 2003" />
          <Field label="Nationality" value={b.nationality} onChange={setB("nationality")} />
          <Field wide label="Driving licence" value={b.licence} onChange={setB("licence")} />
        </div>
      </details>
    </div>
  );
}

export function AddSections({ data, edit, onAdd, extrasOnly }: { data: ResumeData; edit: Edit; onAdd: (id: string) => void; extrasOnly?: boolean }) {
  const add = (t: SectionType, title?: string) => { const s = newSection(t, [{}], title); edit((d) => ({ ...d, sections: t === "summary" ? [s, ...d.sections] : [...d.sections, s] })); onAdd(s.id); };
  const btn = "btn btn-sm border-[1.5px] border-line bg-white hover:border-ink";
  const types = SECTION_TYPES.filter((t) => t !== "custom" && !data.sections.some((s) => s.type === t) && (!extrasOnly || ["certifications", "languages", "projects"].includes(t)));
  return (
    <div className="flex flex-wrap gap-2">
      {types.map((t) => <button key={t} type="button" className={btn} onClick={() => add(t)}><Plus className="size-4" />{SECTION_META[t].title}</button>)}
      {EXTRAS.filter((x) => !data.sections.some((s) => s.title === x)).map((x) => <button key={x} type="button" className={btn} onClick={() => add("custom", x)}><Plus className="size-4" />{x}</button>)}
      <button type="button" className={btn} onClick={() => add("custom")}><Plus className="size-4" />Something else</button>
    </div>
  );
}

const HELP: Record<SectionType, string> = {
  summary: "Two or three sentences at the top. Easier to write once the rest is done.",
  experience: "Start with your latest job. Internships, part-time and freelance work count.",
  education: "Start with your highest or current course.",
  projects: "Say what it does and what you did. Two good projects can stand in for a job.",
  skills: "Group related skills together. Six to fifteen is plenty.",
  certifications: "Courses and exams that matter for the job you want.",
  languages: "Add your level, such as Native or Fluent.",
  custom: "Awards, clubs, volunteering or anything else that helps.",
};
export const Tips = ({ tips }: { tips: Tip[] }) => tips.length > 0 && <ul className="mb-5 space-y-2 rounded-2xl bg-lilac/60 p-4 text-[15px]">{tips.map((t) => <li key={t.id} className="flex gap-2.5"><Lightbulb className="mt-0.5 size-[18px] flex-none" aria-hidden /><span><b className="font-semibold">{t.label}.</b> {t.tip}</span></li>)}</ul>;
export type PartState = "done" | "example" | "empty";
export function partState(d: ResumeData, id: string, example: Set<string>): PartState {
  if (example.has(id)) return "example";
  if (id === "basics") return d.basics.name && d.basics.email ? "done" : "empty";
  return d.sections.find((s) => s.id === id)?.items.some(itemHasContent) ? "done" : "empty";
}
const Dot = ({ state }: { state: PartState }) => <span className={`grid size-9 flex-none place-items-center rounded-full ${state === "done" ? "pop bg-lime" : state === "example" ? "bg-peach" : "border-2 border-dashed border-ink/25"}`} aria-hidden>{state === "done" ? <Check className="size-[18px]" strokeWidth={3} /> : state === "example" ? <Pencil className="size-4" /> : null}</span>;
const NOTE = { done: "Filled in", example: "Example text, replace it", empty: "Nothing here yet" };

export function ContentPanel({ data, edit, open, setOpen, example, tips, finish, fixedName }: { data: ResumeData; edit: Edit; open: string; setOpen: (id: string) => void; example: Set<string>; tips: Tip[]; finish: () => void; fixedName: string | null }) {
  const setB = (k: keyof Basics) => (v: string) => edit((d) => ({ ...d, basics: { ...d.basics, [k]: v } }));
  const setS = (id: string, p: Partial<Section>) => edit((d) => ({ ...d, sections: d.sections.map((s) => (s.id === id ? { ...s, ...p } : s)) }));
  const dnd = useSort(data.sections, (sections) => edit((d) => ({ ...d, sections })));
  const s = data.sections.find((x) => x.id === open), order = ["basics", ...data.sections.filter((x) => x.visible || x.id === open).map((x) => x.id)];
  const name = (id: string) => (id === "basics" ? "Your details" : data.sections.find((x) => x.id === id)?.title || "Untitled section");
  if (open === "basics" || s) {
    const n = order.indexOf(open), next = order[n + 1], prev = order[n - 1];
    return (
      <div key={open} className="flex min-h-full flex-col">
        <div className="flex-1">
          <button type="button" className="tap -ml-1 mb-1 gap-1.5 font-medium text-soft hover:text-ink" onClick={() => setOpen("")}><ArrowLeft className="size-[18px]" aria-hidden />All sections</button>
          <h2 id="part-title" tabIndex={-1} className="font-head text-3xl font-semibold tracking-[-.025em] !outline-none">{name(open)}</h2>
          <p className="mb-5 mt-1.5 leading-snug text-soft">{s ? HELP[s.type] : "Name, email and phone matter most. The rest is optional."}</p>
          {example.has(open) && <ExampleNote edit={edit} data={data} ids={[open]} />}
          {!example.has(open) && <Tips tips={tips} />}
          {s ? <Items key={s.id} job={data.basics.title} s={s} set={(items) => setS(s.id, { items })} /> : <BasicsForm b={data.basics} setB={setB} fixedName={fixedName} />}
          {s && <details className="mt-3"><summary className="cursor-pointer py-2 font-medium text-soft">Rename, hide or delete this section</summary>
            <div className="mt-3 grid gap-3"><Field wide label="Section heading" value={s.title} onChange={(title) => setS(s.id, { title })} />
              <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-line btn-sm" onClick={() => setS(s.id, { visible: !s.visible })}>{s.visible ? "Hide from resume" : "Show on resume"}</button><button type="button" className="btn btn-sm text-danger hover:bg-[#fbe6e4]" onClick={() => { edit((d) => ({ ...d, sections: d.sections.filter((x) => x.id !== s.id) })); setOpen(""); }}>Delete section</button></div></div></details>}
        </div>
        <div className="sticky bottom-0 -mx-4 -mb-6 mt-8 flex items-center justify-between gap-3 border-t border-line bg-cream px-4 py-3.5 sm:-mx-6 sm:px-6">
          <button type="button" className="btn btn-line btn-sm" onClick={() => setOpen(prev ?? "")}>Back</button>
          <button type="button" className="btn btn-main btn-sm go min-w-0" onClick={() => (next ? setOpen(next) : finish())}><span className="truncate">{next ? `Next: ${name(next)}` : "Check my score"}</span></button>
        </div>
      </div>
    );
  }
  const card = "card flex items-center gap-1 border-[1.5px] border-transparent bg-white pr-2 transition hover:border-ink";
  const face = (id: string) => { const state = partState(data, id, example); return <button type="button" className="flex min-w-0 flex-1 items-center gap-3.5 py-3 text-left" onClick={() => setOpen(id)}><Dot state={state} /><span className="min-w-0"><span className="block truncate text-lg font-semibold leading-tight">{name(id)}</span><span className="block text-[15px] text-soft">{NOTE[state]}</span></span></button>; };
  return (
    <div className="space-y-2.5">
      <div className={`${card} pl-4`}>{face("basics")}<ChevronRight className="mr-2 size-5 flex-none text-soft" aria-hidden /></div>
      <DndContext {...dnd}>
        <SortableContext items={data.sections} strategy={verticalListSortingStrategy}>
          {data.sections.map((x) => (
            <Sortable key={x.id} id={x.id} label={x.title}>{(handle) => (
              <div className={`${card} pl-1.5 ${x.visible ? "" : "opacity-60"}`}>{handle}{face(x.id)}
                <button type="button" className="icon-btn" aria-label={x.visible ? `Hide ${x.title}` : `Show ${x.title}`} title={x.visible ? "Hide from resume" : "Show on resume"} onClick={() => setS(x.id, { visible: !x.visible })}>{x.visible ? <Eye className="size-[18px]" /> : <EyeOff className="size-[18px]" />}</button>
              </div>
            )}</Sortable>
          ))}
        </SortableContext>
      </DndContext>
      <details className="card group bg-transparent"><summary className="flex cursor-pointer list-none items-center justify-center gap-2 rounded-[inherit] border-[1.5px] border-dashed border-ink/35 py-4 font-semibold hover:border-ink hover:bg-white [&::-webkit-details-marker]:hidden"><Plus className="size-5 transition-transform group-open:rotate-45" aria-hidden />Add a section</summary><div className="pt-3"><AddSections data={data} edit={edit} onAdd={setOpen} /></div></details>
    </div>
  );
}
