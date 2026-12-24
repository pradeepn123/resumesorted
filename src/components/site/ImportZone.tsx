"use client";
import { FileUp, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useResumes } from "@/lib/store";
import type { FileFacts } from "@/lib/file-facts";
import type { ResumeData } from "@/lib/types";

export interface Checked { name: string; data: ResumeData; facts: FileFacts }
const PASTED = "pasted text.txt";
/** With `onRead`, the file is handed over for checking instead of opening in the editor. */
export function ImportZone({ paste = false, onRead }: { paste?: boolean; onRead?: (r: Checked) => void }) {
  const router = useRouter(), id = useId();
  const create = useResumes((s) => s.create);
  const [busy, setBusy] = useState(""), [error, setError] = useState(""), [over, setOver] = useState(false), [text, setText] = useState("");

  const send = async (file: File) => {
    setError("");
    if (file.size > 4 * 1024 * 1024) { setError("This file is larger than 4 MB. Remove large images and try again."); return; }
    setBusy(file.name);
    try {
      const body = new FormData(); body.append("file", file); if (onRead) body.append("check", "1");
      const res = await fetch("/api/parse", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { data?: ResumeData; facts?: FileFacts; error?: string };
      if (!res.ok || !json.data) throw new Error(json.error || "The file could not be read. Try again.");
      if (onRead && json.facts) { onRead({ name: file.name, data: json.data, facts: file.name === PASTED ? { ...json.facts, kind: "paste" } : json.facts }); return; }
      router.push(`/builder/${create({ data: json.data, template: "ledger" })}?imported=1`);
    } catch (e) {
      setError(e instanceof TypeError ? "The upload did not go through. Check your connection and try again." : (e as Error).message);
      setBusy("");
    }
  };
  return (
    <div>
      <label htmlFor={id}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f && !busy) send(f); }}
        className={`flex min-h-[230px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-dashed px-6 py-8 text-center focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-ink ${over ? "border-ink bg-lime" : "border-ink/45 bg-white/85 hover:border-ink"}`}>
        {busy ? <LoaderCircle className="size-9 animate-spin" aria-hidden /> : <FileUp className="size-9" strokeWidth={1.6} aria-hidden />}
        <span className="text-xl font-bold">{busy ? `Reading ${busy}` : "Drop your resume here, or choose a file"}</span>
        <span className="text-soft">{onRead ? "PDF, DOCX, DOC or TXT, up to 4 MB" : "PDF (also from LinkedIn), DOCX, DOC, XLSX, XLS, CSV or TXT, up to 4 MB"}</span>
        <input id={id} type="file" className="sr-only" disabled={Boolean(busy)} accept={onRead ? ".pdf,.docx,.doc,.txt" : ".pdf,.docx,.doc,.xlsx,.xls,.ods,.csv,.txt,.md"} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) send(f); }} />
      </label>
      <p role="alert" className={error ? "mt-3 rounded-md bg-[#fbe6e4] px-4 py-3 font-medium text-danger" : ""}>{error}</p>
      {onRead && error.includes("no readable text") && <p className="mt-3">Application software cannot read a scan either. Do not send this file to an employer.</p>}
      {!onRead && <p className="mt-3">No file yet? <a className="font-semibold underline" href="/api/excel-template" download>Download the Excel template</a>, fill it in, and import it.</p>}
      {paste && (
        <form className="mt-8" onSubmit={(e) => { e.preventDefault(); if (text.trim()) send(new File([text], PASTED, { type: "text/plain" })); }}>
          <label className="mb-2 block text-xl font-bold" htmlFor={`${id}-t`}>Or paste the text</label>
          <textarea id={`${id}-t`} className="field" rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={"Your name\nyou@example.com\n\nExperience\nWeb Intern, Company, May 2026 - Jul 2026\n- What you built"} />
          <button className="btn btn-main mt-3" disabled={!text.trim() || Boolean(busy)}>{onRead ? "Check this text" : "Import text"}</button>
        </form>
      )}
    </div>
  );
}
