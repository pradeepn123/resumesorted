"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { SAMPLES, useResumes } from "@/lib/store";
import { designFor, type Template } from "@/lib/templates";

const DATA = { developer: SAMPLES.developer(), student: SAMPLES.student(), analyst: SAMPLES.analyst() };
export function TemplateCard({ t, photo = true }: { t: Template; photo?: boolean }) {
  const [accent, setAccent] = useState(t.accent);
  const router = useRouter();
  const create = useResumes((s) => s.create);
  const resume = useMemo(() => ({ id: t.id, name: "", updatedAt: 0, design: { ...designFor(t.id), accent, ...(photo ? {} : { photo: "off" as const }) }, data: DATA[t.who] }), [t, accent, photo]);
  const use = () => router.push(`/builder/${create({ design: resume.design, data: DATA[t.who], name: `${t.name} resume` })}`);
  return (
    <article className="reveal min-w-0">
      <button onClick={use} aria-label={`Use the ${t.name} template`} className="paper block w-full overflow-hidden rounded-lg tilt"><ResumeThumb resume={resume} /></button>
      <div className="mt-4 flex items-start justify-between gap-2">
        <div><h3 className="font-head text-2xl font-semibold leading-tight tracking-[-.02em]">{t.name}</h3><p className="text-soft">{t.note}</p></div>
        <button className="btn btn-line btn-sm" onClick={use}>Use</button>
      </div>
      <div className="mt-2 flex gap-2" role="group" aria-label={`${t.name} colours`}>
        {t.swatches.map((c) => <button key={c} className="swatch" style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={c === accent} onClick={() => setAccent(c)} />)}
      </div>
    </article>
  );
}
