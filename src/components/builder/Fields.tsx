"use client";
import { useId } from "react";
export function Field({ label, value, onChange, rows, type = "text", wide, placeholder, autoComplete, list }: { label: string; value: string; onChange: (v: string) => void; rows?: number; type?: string; wide?: boolean; placeholder?: string; autoComplete?: string; list?: string[] }) {
  const id = useId();
  const p = { id, className: "field", value, placeholder, onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  return <div className={wide || rows ? "col-span-2" : "col-span-2 sm:col-span-1"}><label className="label" htmlFor={id}>{label}</label>{rows ? <textarea {...p} rows={rows} style={{ fieldSizing: "content", minHeight: `${rows * 1.5 + 1}em` } as React.CSSProperties} /> : <input {...p} type={type} autoComplete={autoComplete} list={list && `${id}-l`} />}{list && <datalist id={`${id}-l`}>{list.map((x) => <option key={x} value={x} />)}</datalist>}</div>;
}
