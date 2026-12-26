import type { ReactNode } from "react";

/** Pieces shared by the example and guide pages. */
export const Part = ({ title, children }: { title: string; children: ReactNode }) => <section><h2 className="font-head text-[clamp(26px,2.6vw,36px)] font-semibold leading-tight tracking-[-.02em]">{title}</h2><div className="mt-4 space-y-4 text-lg leading-relaxed">{children}</div></section>;
export const List = ({ items }: { items: string[] }) => <ul className="list-disc space-y-2.5 pl-5 marker:text-brand">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
/** A weak line beside the stronger one. */
export const Swaps = ({ items }: { items: [string, string][] }) => <dl className="space-y-4">{items.map(([weak, strong]) => <div key={weak} className="card bg-white p-5 sm:p-6"><dt className="text-soft"><span className="text-sm font-medium">Instead of</span><br />{weak}</dt><dd className="mt-3 font-semibold"><span className="text-sm font-medium text-brand">Write</span><br />{strong}</dd></div>)}</dl>;
