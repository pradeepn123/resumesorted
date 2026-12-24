"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { flushSync } from "react-dom";
import { Title } from "./Seen";

export type Question = { ask: string; short: string; more: string; go: [href: string, label: string] };
const TINT = ["bg-lilac", "bg-peach", "bg-mint"];

/** Questions on the left, the chosen answer large on the right. On phones each answer opens under its question. */
export function Questions({ items }: { items: Question[] }) {
  const [now, setNow] = useState(0);
  const choose = (i: number, el: HTMLElement) => {
    const before = el.getBoundingClientRect().top;
    flushSync(() => setNow(i));
    // An answer closing above would push the page up. Keep the question where it was tapped.
    scrollBy({ top: el.getBoundingClientRect().top - before, behavior: "instant" });
  };
  return (
    <section id="questions" className="wrap scroll-mt-24 pb-[clamp(88px,11vw,160px)]">
      <div className="mb-[clamp(28px,4vw,56px)] flex flex-wrap items-end justify-between gap-6"><Title className="max-w-[9em]">Questions people ask</Title><Link className="btn btn-line btn-lg" href="/contact">Ask us something else</Link></div>
      <ul className="relative space-y-2 lg:flex lg:min-h-[500px] lg:flex-col">
        {items.map((q, i) => {
          const on = i === now;
          return (
            <li key={q.ask} className="lg:flex lg:flex-1">
              <button id={`ask-${i}`} aria-expanded={on} aria-controls={`answer-${i}`} onClick={(e) => choose(i, e.currentTarget)} className={`flex min-h-[72px] w-full items-center justify-between gap-4 rounded-3xl px-5 py-4 text-left text-[clamp(18px,1.6vw,21px)] font-medium leading-snug transition-colors sm:px-7 lg:w-[calc(42%-8px)] ${on ? "bg-ink text-white" : "bg-white hover:bg-sand"}`}>{q.ask}<ArrowRight aria-hidden className={`size-5 flex-none transition-transform duration-300 ${on ? "rotate-90 text-lime lg:rotate-0" : "text-soft"}`} /></button>
              <div id={`answer-${i}`} role="region" aria-labelledby={`ask-${i}`} hidden={!on} className={`panel mt-2 p-[clamp(24px,4vw,60px)] lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:w-[58%] ${TINT[i % TINT.length]}`}>
                <div className="flex h-full flex-col items-start justify-between gap-8">
                  <p className="display wipe pb-1 text-[clamp(32px,4.2vw,60px)]">{q.short}</p>
                  <div className="rise" style={{ animationDelay: ".12s" }}><p className="max-w-[56ch] text-pretty text-[17px] leading-relaxed text-ink/85 lg:text-lg">{q.more}</p><Link className="btn btn-main go mt-6" href={q.go[0]}>{q.go[1]}</Link></div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
