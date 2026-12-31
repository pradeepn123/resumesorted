import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { type Generated, Kysely, PGliteDialect, PostgresDialect, sql } from "kysely";
import { Pool } from "pg";
import type { Resume } from "../types";

export interface DB {
  resume: { userId: string; id: string; body: Resume; updatedAt: string };
  ai_use: { userId: string; used: number };
  payment: { orderId: string; userId: string | null; plan: string; resumeId: string | null; amount: number; points: Generated<number>; paymentId: string | null; createdAt: string; paidAt: string | null };
  download: { orderId: string; resumeId: string; createdAt: string };
  /** Which resume, in which template, a plan has been used for. `download` is the older list, by resume only, and is no longer written to. */
  template_use: { orderId: string; resumeId: string; template: string; createdAt: string };
  fixed_name: { orderId: string; resumeId: string; userId: string; name: string };
  invite: { userId: string; code: string };
  referral: { friendId: string; userId: string; createdAt: string };
  /** Made and changed by Better Auth. Only read here, except that a new login ends the older ones, and Google replaces an unconfirmed password. */
  user: { id: string; email: string; emailVerified: boolean };
  account: { id: string; userId: string; providerId: string };
  session: { id: string; userId: string; createdAt: Date };
}

const running = (pid: number) => { try { process.kill(pid, 0); return true; } catch (e) { return (e as NodeJS.ErrnoException).code === "EPERM"; } };
/** Two servers writing to the same local files would damage them, so only one may hold them at a time. */
export async function claim(dir: string, wait = 8000) {
  const file = `${dir}.lock`, until = Date.now() + wait;
  for (;;) {
    try { writeFileSync(file, String(process.pid), { flag: "wx" }); break; } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
      let pid = 0; try { pid = Number(readFileSync(file, "utf8")); } catch { continue; }
      if (pid === process.pid) return;
      // An empty file is one that is being written right now.
      if (pid && !running(pid)) { rmSync(file, { force: true }); continue; }
      if (Date.now() > until) throw new Error(`Another copy of this app (process ${pid}) is using ${dir}. Stop it, or set LOCAL_DB_DIR to a different folder.`);
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  process.once("exit", () => { try { if (Number(readFileSync(file, "utf8")) === process.pid) rmSync(file); } catch { /* already gone */ } });
}

/** Hosted Postgres when DATABASE_URL is set; otherwise a Postgres that lives in ./.data on this computer. */
export const hosted = Boolean(process.env.DATABASE_URL);
function connect(): Kysely<DB> {
  if (hosted) return new Kysely<DB>({ dialect: new PostgresDialect({ pool: new Pool({ connectionString: process.env.DATABASE_URL, max: 5 }) }) });
  if (process.env.VERCEL || process.env.RENDER) throw new Error("Set DATABASE_URL: this host does not keep files between requests.");
  return new Kysely<DB>({
    dialect: new PGliteDialect({
      pglite: async () => {
        const { PGlite } = await import("@electric-sql/pglite");
        const dir = process.env.LOCAL_DB_DIR ?? ".data/db";
        mkdirSync(dir, { recursive: true });
        await claim(dir);
        return new PGlite(dir);
      },
    }),
  });
}
// One connection across dev reloads: two would corrupt the local files.
const g = globalThis as unknown as { __db?: Kysely<DB>; __ready?: Promise<void>; __for?: string };
export const db = (g.__db ??= connect());

export async function migrate(authMigrations: () => Promise<void>) {
  await authMigrations();
  await sql`create table if not exists resume (
    "userId" text not null references "user"(id) on delete cascade,
    id text not null, body jsonb not null, "updatedAt" bigint not null,
    primary key ("userId", id))`.execute(db);
  await sql`create table if not exists ai_use ("userId" text primary key references "user"(id) on delete cascade, used integer not null)`.execute(db);
  // Payment records outlive a deleted account, for your books, but no longer point to a person.
  await sql`create table if not exists payment (
    "orderId" text primary key, "userId" text references "user"(id) on delete set null,
    plan text not null, "resumeId" text, amount integer not null, "paymentId" text,
    "createdAt" bigint not null, "paidAt" bigint)`.execute(db);
  await sql`create index if not exists payment_user on payment ("userId")`.execute(db);
  await sql`alter table payment add column if not exists points integer not null default 0`.execute(db);
  // Which resumes a pass has been used for.
  await sql`create table if not exists download ("orderId" text not null references payment("orderId") on delete cascade, "resumeId" text not null, "createdAt" bigint not null, primary key ("orderId", "resumeId"))`.execute(db);
  await sql`create table if not exists template_use ("orderId" text not null references payment("orderId") on delete cascade, "resumeId" text not null, template text not null, "createdAt" bigint not null, primary key ("orderId", "resumeId", template))`.execute(db);
  // Resumes counted before templates were: each keeps its place, in the template it has now. Copied once.
  await sql`insert into template_use select d."orderId", d."resumeId", r.body->'design'->>'template', d."createdAt" from download d join payment p on p."orderId" = d."orderId" join resume r on r."userId" = p."userId" and r.id = d."resumeId"
    where r.body->'design'->>'template' is not null and not exists (select 1 from template_use u where u."orderId" = d."orderId" and u."resumeId" = d."resumeId")`.execute(db);
  // The name on a resume when it was first downloaded. Goes when the account goes.
  await sql`create table if not exists fixed_name ("orderId" text not null references payment("orderId") on delete cascade, "resumeId" text not null, "userId" text not null references "user"(id) on delete cascade, name text not null, primary key ("orderId", "resumeId"))`.execute(db);
  await sql`create table if not exists invite ("userId" text primary key references "user"(id) on delete cascade, code text not null unique)`.execute(db);
  // Deleting an account takes its points back, so the same person cannot join again and again.
  await sql`create table if not exists referral ("friendId" text primary key references "user"(id) on delete cascade, "userId" text not null references "user"(id) on delete cascade, "createdAt" bigint not null)`.execute(db);
  await sql`create index if not exists referral_user on referral ("userId")`.execute(db);
}
/** The local database sets itself up. A hosted one is set up once with `npm run migrate`. */
export function ready(run: () => Promise<void>) {
  if (hosted) return Promise.resolve();
  // Runs again when the tables above change while the dev server is up. Otherwise a new table would be missing until a restart.
  if (g.__for !== String(migrate)) { g.__ready = undefined; g.__for = String(migrate); }
  return (g.__ready ??= migrate(run).catch((e) => { g.__ready = undefined; throw e; }));
}
