"use client";
import { useState } from "react";
import { STYLES, TEMPLATES, type Style } from "@/lib/templates";
import { TemplateCard } from "./TemplateCard";

const Toggle = ({ on, set, children }: { on: boolean; set: () => void; children: React.ReactNode }) => (
  <button aria-pressed={on} onClick={set} className={`btn btn-sm ${on ? "bg-ink text-white" : "bg-white hover:bg-sand"}`}>{children}</button>
);
export function TemplateGallery() {
  const [style, setStyle] = useState<Style | "All">("All"), [one, setOne] = useState(false), [photo, setPhoto] = useState(true);
  const list = TEMPLATES.filter((t) => (style === "All" || t.styles.includes(style)) && (!one || t.ats));
  return (
    <>
      <div className="mb-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Style">{(["All", ...STYLES] as const).map((s) => <Toggle key={s} on={style === s} set={() => setStyle(s)}>{s}</Toggle>)}</div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 font-medium">
          <label className="flex cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-5 accent-ink" checked={photo} onChange={(e) => setPhoto(e.target.checked)} />Show photo</label>
          <label className="flex cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-5 accent-ink" checked={one} onChange={(e) => setOne(e.target.checked)} />One column only</label>
        </div>
      </div>
      <p role="status" className="sr-only">{list.length} templates</p>
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map((t) => <TemplateCard key={t.id} t={t} photo={photo} />)}</div>
    </>
  );
}
