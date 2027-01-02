import { sql } from "kysely";
import { STEPS, type Step } from "../count";
import { db } from "./db";

const DAY = 86_400_000;
/** The date in India, as 2027-01-02. */
export const dayOf = (t: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(t);

/** One row for each person, day and step. `clicks` on the download row is how many it took to get there the first time. */
export async function seen(visitor: string, step: Step | "clicks", clicks: number, now = Date.now()) {
  const day = dayOf(now), view = step === "visit" ? 1 : 0;
  await sql`insert into visit (day, visitor, step, hits, clicks) values (${day}, ${visitor}, 'visit', ${view}, ${clicks})
    on conflict (day, visitor, step) do update set hits = visit.hits + excluded.hits, clicks = visit.clicks + excluded.clicks`.execute(db);
  if (step === "visit" || step === "clicks") return;
  await sql`insert into visit (day, visitor, step, hits, clicks) select v.day, v.visitor, ${sql.lit(step)}, 1, v.clicks from visit v where v.day = ${day} and v.visitor = ${visitor} and v.step = 'visit'
    on conflict (day, visitor, step) do update set hits = visit.hits + 1`.execute(db);
}

export type DayRow = Record<Step, number> & { day: string; views: number; files: number; joined: number; paid: number; clicks: number | null };
/** The newest day first, back to the day counting began. */
export async function daily(days: number, now = Date.now()) {
  const list = Array.from({ length: days }, (_, i) => dayOf(now - i * DAY)), from = list[days - 1], start = now - (days + 1) * DAY;
  const paidDay = sql<string>`to_char(to_timestamp("paidAt" / 1000.0) at time zone 'Asia/Kolkata', 'YYYY-MM-DD')`, joinDay = sql<string>`to_char("createdAt" at time zone 'Asia/Kolkata', 'YYYY-MM-DD')`;
  const [steps, first, paid, joined] = await Promise.all([
    db.selectFrom("visit").select((e) => ["day", "step", e.fn.countAll().as("n"), e.fn.sum("hits").as("hits"), e.fn.sum("clicks").as("clicks")]).where("day", ">=", from).groupBy(["day", "step"]).execute(),
    db.selectFrom("visit").select((e) => e.fn.min("day").as("day")).executeTakeFirst(),
    db.selectFrom("payment").select((e) => [paidDay.as("on"), e.fn.countAll().as("n")]).where("paidAt", ">=", String(start)).where("amount", ">", 0).where("test", "=", false).groupBy(paidDay).execute(),
    db.selectFrom("user").select((e) => [joinDay.as("on"), e.fn.countAll().as("n")]).where("createdAt", ">=", new Date(start)).groupBy(joinDay).execute(),
  ]);
  const began = first?.day ?? null, n = (v: unknown) => Number(v ?? 0);
  const rows: DayRow[] = list.filter((d) => d >= (began ?? list[0])).map((day) => {
    const of = (s: Step) => steps.find((x) => x.day === day && x.step === s), got = n(of("download")?.n);
    return { day, ...(Object.fromEntries(STEPS.map((s) => [s, n(of(s)?.n)])) as Record<Step, number>), views: n(of("visit")?.hits), files: n(of("download")?.hits), clicks: got ? n(of("download")?.clicks) / got : null, paid: n(paid.find((x) => x.on === day)?.n), joined: n(joined.find((x) => x.on === day)?.n) };
  });
  const sum = (k: Step | "views" | "files" | "joined" | "paid") => rows.reduce((t, r) => t + r[k], 0), got = sum("download");
  return { began, rows, sum, clicks: got ? rows.reduce((t, r) => t + (r.clicks ?? 0) * r.download, 0) / got : null };
}
