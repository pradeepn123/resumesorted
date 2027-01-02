/** The way from a first visit to a download. Counted per person per day, without names or accounts. */
export const STEPS = ["visit", "start", "checkout", "pay", "download"] as const;
export type Step = (typeof STEPS)[number];
/** What opening a page says about how far someone got. */
export const stepFor = (path: string): Step | null => (/^\/(builder|letter)\/./.test(path) || /^\/create\/(?!ai\/?$)./.test(path) ? "start" : /^\/download\/./.test(path) ? "checkout" : null);

const KEY = "resumesorted-day";
let clicks = 0, spare = "";
/** A random number that changes every day, so nobody can be followed from one day to the next. */
function today(): string {
  const day = new Date().toDateString();
  try {
    const old = JSON.parse(localStorage.getItem(KEY) ?? "null") as { day?: string; id?: string } | null;
    if (old?.day === day && old.id) return old.id;
    const id = crypto.randomUUID(); localStorage.setItem(KEY, JSON.stringify({ day, id })); return id;
  } catch { return (spare ||= crypto.randomUUID()); }
}
/** Never gets in the way: if it cannot be sent, nothing happens. Automated browsers are not people. */
export function count(step: Step | "clicks") {
  try {
    if (navigator.webdriver || location.pathname.startsWith("/admin") || (step === "clicks" && !clicks)) return;
    const body = JSON.stringify({ id: today(), step, clicks }); clicks = 0;
    navigator.sendBeacon("/api/seen", new Blob([body], { type: "application/json" }));
  } catch { /* counting is never worth an error */ }
}
/** Counts presses on links, buttons and fields, and sends them when the page is left. */
export function watchClicks() {
  const press = (e: MouseEvent) => { if (e.isTrusted && (e.target as Element | null)?.closest?.("a,button,summary,select,input,textarea")) clicks++; };
  const leave = () => { if (document.visibilityState === "hidden") count("clicks"); };
  document.addEventListener("click", press, true); document.addEventListener("visibilitychange", leave);
  return () => { document.removeEventListener("click", press, true); document.removeEventListener("visibilitychange", leave); };
}
