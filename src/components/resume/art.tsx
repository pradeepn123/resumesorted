import type { CSSProperties, ReactNode } from "react";
import type { Template } from "@/lib/templates";

/** The drawings behind the creative templates. All of them take their colours from the accent.
 *  Anything text can end up on is mixed with enough white to keep dark text readable. */
type Ink = "accent" | "b" | "c" | "deep";
const ink = (v: Ink, pct = 100) => (pct === 100 ? `var(--rz-${v})` : `color-mix(in srgb, var(--rz-${v}) ${pct}%, #fff)`);
const f = (v: Ink, pct?: number): CSSProperties => ({ fill: ink(v, pct) });
const line = (v: Ink, pct: number, width: number): CSSProperties => ({ fill: "none", stroke: ink(v, pct), strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" });
const Sheet = ({ children }: { children: ReactNode }) => <svg className="rz-art" viewBox="0 0 794 1123" width="794" height="1123" aria-hidden>{children}</svg>;

const Lagoon = ({ first }: { first: boolean }) => (
  <Sheet>
    {first && <>
      <path style={f("accent", 16)} d="M452 0C430 56 470 100 520 126C566 150 562 196 622 216C690 238 744 206 794 214V0Z" />
      <path style={f("b", 34)} d="M640 0C632 34 660 52 694 58C736 66 742 108 794 112V0Z" />
      <path style={line("accent", 42, 2)} d="M424 0C402 62 446 114 500 140C548 164 544 212 612 234C684 256 742 222 794 230" />
    </>}
    <path style={f("accent", 16)} d="M0 1050C96 1012 190 1034 282 1056C392 1082 470 1040 566 1034C660 1028 730 1052 794 1032V1123H0Z" />
    <path style={f("b", 55)} d="M0 1082C86 1052 158 1066 250 1086C366 1110 470 1072 584 1068C672 1064 734 1084 794 1070V1123H0Z" />
    <path style={f("accent")} d="M0 1106C120 1078 214 1096 322 1108C450 1122 560 1094 794 1102V1123H0Z" />
  </Sheet>
);

const T = 56.15;
/** One tile in a 56 by 56 square. */
const TILES: ((a: Ink, b: Ink) => ReactNode)[] = [
  (a, b) => <><rect width={T} height={T} style={f(a)} /><path d={`M0 0A${T} ${T} 0 0 1 ${T} ${T}H0Z`} style={f(b)} /></>,
  (a, b) => <><rect width={T} height={T} style={f(a)} /><circle cx={T / 2} cy={T / 2} r={17} style={f(b)} /></>,
  (a, b) => <><rect width={T} height={T} style={f(a, 22)} /><path d={`M0 ${T}L${T} 0V${T}Z`} style={f(b)} /></>,
  (a, b) => <><rect width={T} height={T} style={f(a)} /><path d={`M0 ${T / 2}A${T / 2} ${T / 2} 0 0 1 ${T} ${T / 2}ZM0 ${T}A${T / 2} ${T / 2} 0 0 1 ${T} ${T}Z`} style={f(b)} /></>,
  (a, b) => <><rect width={T} height={T} style={f(a, 22)} />{[7, 21, 35, 49].map((y) => <rect key={y} y={y - 3} width={T} height={6} style={f(b)} />)}</>,
  (a, b) => <><rect width={T} height={T} style={f(a)} /><path d={`M${T} 0A${T} ${T} 0 0 0 0 ${T}H${T}Z`} style={f(b)} /></>,
];
const INKS: [Ink, Ink][] = [["accent", "b"], ["c", "deep"], ["accent", "accent"], ["b", "c"], ["c", "accent"], ["deep", "b"], ["b", "accent"]];
const Mosaic = () => <Sheet>{Array.from({ length: 20 }, (_, i) => <g key={i} transform={`translate(0 ${i * T})`}>{TILES[(i * 5 + Math.floor(i / 6)) % 6](...INKS[(i * 3) % 7])}</g>)}</Sheet>;

/** A stem with pairs of leaves, growing up from 0,0. */
const Branch = ({ at, turn, size, v, pct, n = 6 }: { at: [number, number]; turn: number; size: number; v: Ink; pct: number; n?: number }) => (
  <g transform={`translate(${at}) rotate(${turn}) scale(${size})`}>
    <path d={`M0 0Q8 ${-n * 15} 0 ${-n * 30}`} style={line(v, pct, 2.2)} />
    {Array.from({ length: n }, (_, i) => { const s = 1 - i * 0.09; return [-1, 1].map((side) => <path key={`${i}${side}`} transform={`translate(3 ${-i * 30 - (side > 0 ? 22 : 10)}) rotate(${side * 52}) scale(${s})`} d="M0 0C-15 -16 -13 -42 0 -60C13 -42 15 -16 0 0Z" style={f(v, side > 0 ? pct : pct - 7)} />); })}
    <path transform={`translate(0 ${-n * 30 + 6}) scale(.55)`} d="M0 0C-15 -16 -13 -42 0 -60C13 -42 15 -16 0 0Z" style={f(v, pct)} />
  </g>
);
const Botanica = ({ first }: { first: boolean }) => (
  <Sheet>
    {first && <><Branch at={[-12, 18]} turn={118} size={1.05} v="accent" pct={34} /><Branch at={[-16, 60]} turn={158} size={0.8} v="b" pct={32} n={5} /><Branch at={[806, 18]} turn={-118} size={1.05} v="accent" pct={34} /><Branch at={[810, 60]} turn={-158} size={0.8} v="b" pct={32} n={5} /></>}
    <Branch at={[806, 1132]} turn={-72} size={0.86} v="accent" pct={34} /><Branch at={[812, 1100]} turn={-24} size={0.66} v="b" pct={32} n={5} />
    <Branch at={[-12, 1132]} turn={72} size={0.86} v="accent" pct={34} /><Branch at={[-18, 1100]} turn={24} size={0.66} v="b" pct={32} n={5} />
  </Sheet>
);

const Poster = ({ first }: { first: boolean }) => (
  <Sheet>
    {first && [[300, "accent", 48], [246, "c", 40], [192, "b", 50], [138, "accent", 26], [84, "c", 55]].map(([r, v, p]) => <circle key={r} cx={794} cy={0} r={r as number} style={f(v as Ink, p as number)} />)}
    {[[74, "accent", 100], [52, "c", 55], [30, "b", 100]].map(([r, v, p]) => <circle key={r} cx={0} cy={1123} r={r as number} style={f(v as Ink, p as number)} />)}
  </Sheet>
);

/** x, y, shape, colour, turn. Kept near the edges, away from the middle of the page. */
const BITS: [number, number, 0 | 1 | 2 | 3 | 4, Ink, number][] = [
  [26, 30, 0, "b", 0], [92, 20, 1, "accent", 20], [170, 34, 2, "c", 0], [262, 16, 3, "accent", 30], [338, 32, 0, "accent", 0], [420, 18, 4, "b", 15], [502, 34, 2, "accent", 40], [590, 18, 1, "c", -20], [668, 36, 3, "b", 10], [748, 24, 0, "c", 0],
  [772, 84, 2, "accent", 70], [774, 142, 4, "c", 30], [778, 196, 1, "b", 40], [18, 96, 3, "c", 60], [22, 170, 2, "b", 90],
];
const SHAPES = [
  (v: Ink) => <circle r={7} style={f(v, 75)} />,
  (v: Ink) => <path d="M-9 7L0 -9L9 7Z" style={f(v, 75)} />,
  (v: Ink) => <path d="M-16 0Q-12 -9 -8 0T0 0T8 0T16 0" style={line(v, 80, 3.4)} />,
  (v: Ink) => <rect x={-7} y={-7} width={14} height={14} rx={2} style={line(v, 80, 3)} />,
  (v: Ink) => <path d="M-8 0H8M0 -8V8" style={line(v, 80, 4)} />,
];
const Confetti = ({ first }: { first: boolean }) => (
  <Sheet>
    {first && BITS.map(([x, y, s, v, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>{SHAPES[s](v)}</g>)}
    {BITS.slice(0, 10).map(([x, y, s, v, a], i) => <g key={i} transform={`translate(${794 - x} ${1125 - y}) rotate(${a})`}>{SHAPES[s](v)}</g>)}
  </Sheet>
);

const ART: Record<NonNullable<Template["art"]>, (p: { first: boolean }) => ReactNode> = {
  lagoon: Lagoon, mosaic: Mosaic, botanica: Botanica, poster: Poster, confetti: Confetti,
  aurora: ({ first }) => <div className={`rz-art rz-aurora${first ? " rz-aurora-top" : ""}`} aria-hidden />,
};
export function Art({ t, first }: { t: Template; first: boolean }) { const Draw = t.art && ART[t.art]; return Draw ? <Draw first={first} /> : null; }
