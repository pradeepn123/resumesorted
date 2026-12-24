import { SITE } from "@/lib/site";

/** A resume with its lines sorted, longest first. The same drawing is in src/app/icon.svg. */
export const Mark = ({ className = "size-9" }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden>
    <rect width="32" height="32" rx="9" fill="#d8f24f" />
    <path d="M7.5 7A2.5 2.5 0 0 1 10 4.5h8.5l6 6V25a2.5 2.5 0 0 1-2.5 2.5H10A2.5 2.5 0 0 1 7.5 25z" fill="#151512" />
    <path d="M11.5 13.5h9M11.5 18h6.3M11.5 22.5h3.4" stroke="#d8f24f" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
export const Wordmark = () => <span className="font-head inline-flex items-center gap-2 text-[clamp(15.5px,5vw,27px)] font-bold tracking-[-.03em] sm:gap-2.5"><Mark className="size-[1.35em] flex-none" />{SITE.name}</span>;
