"use client";
import { useRouter } from "next/navigation";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { SAMPLES, useResumes } from "@/lib/store";
import { designFor } from "@/lib/templates";
const LIST = [["student", "harbour", "bg-lilac"], ["developer", "signal", "bg-mint"], ["analyst", "studio", "bg-peach"]] as const;
export function Examples() {
  const router = useRouter(), create = useResumes((s) => s.create);
  return (
    <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
      {LIST.map(([k, template, tint]) => {
        const d = SAMPLES[k](), b = d.basics;
        return (
          <article key={k} className={`card reveal group flex flex-col overflow-hidden ${tint}`}>
            <div className="p-7 pb-5"><h3 className="font-head text-[28px] font-semibold leading-tight tracking-[-.02em]">{b.title}</h3><p className="mt-1 text-[15px]">{b.name}, example</p>
              <button className="btn btn-sm mt-5 bg-white hover:bg-ink hover:text-white" onClick={() => router.push(`/builder/${create({ data: d, template, name: `${b.title} resume` })}`)}>Start from this example</button></div>
            <div className="mt-auto h-[270px] px-7"><div className="paper overflow-hidden rounded-t-lg transition-transform duration-500 ease-out group-hover:-translate-y-3"><ResumeThumb resume={{ id: k, name: "", updatedAt: 0, design: designFor(template), data: d }} /></div></div>
          </article>
        );
      })}
    </div>
  );
}
