"use client";
import { useId, useState } from "react";
const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Reads "Mar 2023", "03/2023" and "2023". Null means the text is something else and is left alone. */
export function readDate(v: string): { m: string; y: string } | null {
  const t = v.trim();
  if (!t) return { m: "", y: "" };
  let x = /^([a-z]{3})[a-z]*\.?,?\s+(\d{4})$/i.exec(t);
  if (x) { const m = M.find((k) => k.toLowerCase() === x![1].toLowerCase()); return m ? { m, y: x[2] } : null; }
  x = /^(\d{1,2})[/.-](\d{4})$/.exec(t);
  if (x) return M[Number(x[1]) - 1] ? { m: M[Number(x[1]) - 1], y: x[2] } : null;
  return /^\d{4}$/.test(t) ? { m: "", y: t } : null;
}
export function DateField({ label, value, onChange, disabled }: { label: string; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const id = useId(), d = readDate(value), now = new Date().getFullYear();
  const [month, setMonth] = useState("");
  const years = Array.from({ length: 62 }, (_, i) => String(now + 7 - i));
  if (!d && !disabled) return <div className="col-span-2 sm:col-span-1"><label className="label" htmlFor={id}>{label}</label><input id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)} /></div>;
  const y = d?.y ?? "", m = d?.m || (y ? "" : month);
  const put = (nm: string, ny: string) => { setMonth(nm); onChange(ny ? [nm, ny].filter(Boolean).join(" ") : ""); };
  return (
    <fieldset className="col-span-2 sm:col-span-1" disabled={disabled}>
      <legend className="label">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        <select aria-label={`${label} month`} className="field !pl-2.5 !pr-1" value={m} onChange={(e) => put(e.target.value, y)}><option value="">Month</option>{M.map((x) => <option key={x}>{x}</option>)}</select>
        <select aria-label={`${label} year`} className="field !pl-2.5 !pr-1" value={y} onChange={(e) => put(m, e.target.value)}><option value="">Year</option>{y && !years.includes(y) && <option>{y}</option>}{years.map((x) => <option key={x}>{x}</option>)}</select>
      </div>
    </fieldset>
  );
}
