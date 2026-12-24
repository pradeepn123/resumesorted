import type { ReactNode } from "react";

/** Words come up one after another. The text itself is unchanged for screen readers and search engines. */
export const Words = ({ children }: { children: string }) => <>{children.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className="word"><span style={{ animationDelay: `${i * 0.07}s` }}>{w}</span></span></span>)}</>;

/** Lime, lilac and peach light behind the top of a page. */
export const Glows = ({ moving = "" }: { moving?: string }) => (
  <div className="absolute inset-0 -z-10 overflow-clip" aria-hidden>
    <div className={`glow -right-[12%] -top-[45%] aspect-square w-[58%] min-w-[320px] bg-[radial-gradient(closest-side,#d8f24fd9,#d8f24f00)] ${moving}`} style={{ ["--fx" as string]: "-7vw", ["--fy" as string]: "5vw" }} />
    <div className={`glow -bottom-[55%] right-[12%] aspect-square w-[56%] min-w-[270px] bg-[radial-gradient(closest-side,#b9a9f8cc,#b9a9f800)] ${moving}`} style={{ ["--fx" as string]: "8vw", ["--fy" as string]: "-3vw", animationDuration: "11s" }} />
    <div className={`glow -left-[22%] top-[8%] aspect-square w-[42%] min-w-[240px] bg-[radial-gradient(closest-side,#fbc79ab3,#fbc79a00)] ${moving}`} style={{ ["--fx" as string]: "5vw", ["--fy" as string]: "4vw", animationDuration: "9s" }} />
  </div>
);

/** The opening every page shares. */
export function PageTop({ title, children, side }: { title: string; children?: ReactNode; side?: ReactNode }) {
  return (
    <div className="px-[clamp(8px,1.2vw,18px)]"><div className="panel relative isolate overflow-clip bg-sand">
      <Glows />
      <div className="wrap flex flex-wrap items-end justify-between gap-6 pb-[clamp(36px,5vw,68px)] pt-[clamp(44px,6.5vw,92px)]">
        <div className="max-w-[46rem]"><h1 className="display text-[clamp(40px,5.4vw,72px)]"><Words>{title}</Words></h1>{children && <p className="rise mt-4 max-w-[36em] text-pretty text-lg leading-relaxed text-ink/85" style={{ animationDelay: ".25s" }}>{children}</p>}</div>
        {side && <div className="rise flex flex-wrap gap-3" style={{ animationDelay: ".35s" }}>{side}</div>}
      </div>
    </div></div>
  );
}
