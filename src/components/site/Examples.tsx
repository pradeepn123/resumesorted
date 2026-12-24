"use client";
import { useRouter } from "next/navigation";
import { SAMPLE_DATA } from "@/lib/sample";
import { SAMPLES, useResumes } from "@/lib/store";
import { designFor } from "@/lib/templates";
import { TemplateCard } from "./TemplateCard";

const LIST = ([["teacher", "metro"], ["nurse", "harbour"], ["sales", "studio"], ["accountant", "summit"], ["student", "orbit"], ["developer", "signal"]] as const).map(([who, template]) => ({ who, template, resume: { id: who, name: "", updatedAt: 0, design: designFor(template), data: SAMPLE_DATA[who] } }));
export function Examples() {
  const router = useRouter(), create = useResumes((s) => s.create);
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-3">
      {LIST.map(({ who, template, resume }) => {
        const job = resume.data.basics.title;
        return <TemplateCard key={who} resume={resume} name={job} action="Use example" onUse={() => router.push(`/builder/${create({ data: SAMPLES[who](), template, name: `${job} resume` })}`)} />;
      })}
    </div>
  );
}
