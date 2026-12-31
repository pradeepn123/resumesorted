"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLetterStart } from "@/components/letter/LetterStart";
import { SAMPLE_LETTERS } from "@/lib/letter";
import { SAMPLE_DATA } from "@/lib/sample";
import { useResumes } from "@/lib/store";
import { designFor, STYLES, TEMPLATES, type Style, type Template } from "@/lib/templates";
import { TemplateCard } from "./TemplateCard";

const Toggle = ({ on, set, children }: { on: boolean; set: () => void; children: React.ReactNode }) => (
  <button aria-pressed={on} onClick={set} className={`btn btn-sm flex-none ${on ? "bg-ink text-white" : "hover:bg-sand"}`}>{children}</button>
);
const Tick = ({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: React.ReactNode }) => (
  <label className="flex min-h-10 cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-5 accent-ink" checked={on} onChange={(e) => set(e.target.checked)} />{children}</label>
);
/** `letter` shows each design as a cover letter. */
export function TemplateGallery({ letter }: { letter?: boolean }) {
  const [style, setStyle] = useState<Style | "All">("All"), [one, setOne] = useState(false), [photo, setPhoto] = useState(true);
  const list = TEMPLATES.filter((t) => (style === "All" || t.styles.includes(style)) && (!one || t.ats));
  const router = useRouter(), create = useResumes((s) => s.create), { start } = useLetterStart();
  const card = (t: Template) => {
    const design = { ...designFor(t.id), ...(photo ? {} : { photo: "off" as const }) }, data = letter ? { ...SAMPLE_DATA[t.who], letter: SAMPLE_LETTERS[t.who] } : SAMPLE_DATA[t.who];
    if (letter) return <TemplateCard key={t.id} letter resume={{ id: t.id, name: "", updatedAt: 0, design, data }} name={t.name} action="Use template" onUse={() => start(design)} />;
    return <TemplateCard key={t.id} resume={{ id: t.id, name: "", updatedAt: 0, design, data }} name={t.name} action="Use template" onUse={() => router.push(`/builder/${create({ design, data, name: `${t.name} resume` })}`)} />;
  };
  return (
    <>
      <h2 className="sr-only">Templates</h2>
      <div className="mb-8 flex flex-col gap-x-8 gap-y-2 sm:mb-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-bar -m-1 flex gap-1 overflow-x-auto p-1" role="group" aria-label="Style">{(["All", ...STYLES] as const).map((s) => <Toggle key={s} on={style === s} set={() => setStyle(s)}>{s}</Toggle>)}</div>
        <div className="flex flex-wrap items-center gap-x-6 font-medium"><Tick on={photo} set={setPhoto}>Show photo</Tick><Tick on={one} set={setOne}>One column only</Tick><p role="status" className="text-soft max-sm:sr-only">{list.length} {list.length === 1 ? "design" : "designs"}</p></div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-3 xl:grid-cols-4">{list.map(card)}</div>
    </>
  );
}
