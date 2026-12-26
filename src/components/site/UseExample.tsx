"use client";
import { useRouter } from "next/navigation";
import type { Who } from "@/lib/sample";
import { SAMPLES, useResumes } from "@/lib/store";

/** Opens a copy of an example in the editor. */
export function UseExample({ who, template, name }: { who: Who; template: string; name: string }) {
  const router = useRouter(), create = useResumes((s) => s.create);
  return <button className="btn btn-main btn-lg go" onClick={() => router.push(`/builder/${create({ data: SAMPLES[who](), template, name })}`)}>Use this example</button>;
}
