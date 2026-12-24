/** Questions that open and close. The first one starts open. */
export const Faq = ({ items }: { items: readonly (readonly [string, string])[] }) => (
  <div className="space-y-3">{items.map(([q, a], i) => <details key={q} open={!i} className="card group bg-white"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 text-lg font-semibold [&::-webkit-details-marker]:hidden">{q}<span className="grid size-9 flex-none place-items-center rounded-full bg-cream text-2xl font-normal leading-none transition group-open:rotate-45 group-open:bg-lime" aria-hidden>+</span></summary><p className="max-w-[62ch] px-6 pb-7 leading-relaxed text-soft">{a}</p></details>)}</div>
);
