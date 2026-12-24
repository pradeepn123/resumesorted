import { SITE } from "@/lib/site";

/** A page with a cut corner that is also the letter P. */
export const Mark = ({ className = "size-9" }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden>
    <rect width="32" height="32" rx="9" fill="#d8f24f" />
    <path fillRule="evenodd" d="M9 6h8.5l6 6v1.5a6.5 6.5 0 0 1-6.5 6.5h-3v6H9zM14 13.4v2.4h2.6a2.4 2.4 0 0 0 2.4-2.4z" fill="#151512" />
  </svg>
);
export const Wordmark = () => <span className="font-head inline-flex items-center gap-2.5 text-[27px] font-bold tracking-[-.03em]"><Mark />{SITE.name}</span>;
