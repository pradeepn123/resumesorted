import { Check, Minus } from "lucide-react";
import { AI_FREE } from "@/lib/ai";
import { lasts, PLANS } from "@/lib/plans";
import { TEMPLATES } from "@/lib/templates";

const { single, pass } = PLANS;
const every = (label: string) => [label, true, true, true] as const;
/** true is a tick and false is a dash. Numbers come from the files the server charges by, so they cannot disagree. */
const ROWS: readonly (readonly [string, string | boolean, string | boolean, string | boolean])[] = [
  every("Make and edit unlimited resumes"),
  every(`Try all ${TEMPLATES.length} templates, colours and fonts`),
  every("Write a matching cover letter"),
  every("Import from PDF, Word, Excel or LinkedIn"),
  every("Score, ATS check and job ad matching"),
  every("No watermark"),
  ["Download as PDF and Word", false, "1 template", `${pass.templates} templates`],
  ["Download the matching cover letter", false, true, true],
  ["Edit and download again", false, `For ${lasts("single")}`, `For ${lasts("pass")}`],
  ["AI requests", `${AI_FREE}`, `+${single.ai}`, `+${pass.ai}`],
  ["Renews by itself", "Never", "Never", "Never"],
];
const Cell = ({ v }: { v: string | boolean }) => v === true ? <><Check className="mx-auto size-5" strokeWidth={3} aria-hidden /><span className="sr-only">Included</span></> : v === false ? <><Minus className="mx-auto size-5 text-soft" aria-hidden /><span className="sr-only">Not included</span></> : <>{v}</>;
export function Compare() {
  return (
    <div className="card overflow-hidden bg-white">
      <table className="w-full table-fixed border-collapse text-[13px] leading-snug min-[360px]:text-[14px] sm:text-[17px]">
        <caption className="sr-only">What each plan includes</caption>
        <colgroup><col className="w-[31%] sm:w-[37%]" /><col /><col /><col /></colgroup>
        <thead><tr className="align-bottom"><td />{[["Free", 0], [single.name, single.price], [pass.name, pass.price]].map(([n, p], i) => <th key={n} scope="col" className={`px-1 py-5 font-semibold sm:px-4 ${i === 1 ? "bg-lime" : i === 2 ? "bg-ink text-white" : ""}`}>{n}<span className="font-head mt-1 block text-xl min-[360px]:text-2xl sm:text-3xl">₹{p}</span></th>)}</tr></thead>
        <tbody>{ROWS.map(([label, ...cells]) => <tr key={label} className="border-t border-line"><th scope="row" className="py-4 pl-3 pr-1 text-left min-[360px]:pl-4 font-medium sm:pl-7">{label}</th>{cells.map((v, i) => <td key={i} className={`px-1 py-4 text-center sm:px-4 ${i === 1 ? "bg-lime/25" : i === 2 ? "bg-ink/5" : ""}`}><Cell v={v} /></td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
