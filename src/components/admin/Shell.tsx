import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/Chrome";
import { when } from "@/lib/admin";
import { adminFrom } from "@/lib/server/admin";

const TABS = [["/admin", "Overview"], ["/admin/visitors", "Visitors"], ["/admin/customers", "Customers"], ["/admin/payments", "Payments"]] as const;
/** Every admin page calls this before it reads anything. Returns a page to show instead, or null to go on. */
export async function gate(): Promise<ReactNode | null> {
  const who = await adminFrom(await headers());
  if (who.is === "no") notFound();
  if (who.is === "yes") return null;
  return <><SiteHeader /><main className="wrap py-16"><div className="card mx-auto max-w-xl bg-white px-6 py-10 text-center"><h1 className="font-head text-2xl font-semibold">Log in with Google to go on</h1><p className="mt-2 text-soft">You are logged in with a password. For safety, this page needs a Google login with the same email. Log out from the menu at the top, then choose Continue with Google.</p></div></main></>;
}
export function Shell({ title, at, children }: { title: string; at: (typeof TABS)[number][0]; children: ReactNode }) {
  return (
    <><SiteHeader /><main className="wrap min-h-[70vh] py-8 sm:py-12">
      <nav aria-label="Admin" className="mb-6 flex flex-wrap gap-2">{TABS.map(([h, l]) => <Link key={h} href={h} aria-current={h === at ? "page" : undefined} className={`btn btn-sm ${h === at ? "btn-main" : "btn-line"}`}>{l}</Link>)}</nav>
      <h1 className="display mb-6 break-words text-[clamp(30px,4vw,44px)]">{title}</h1>{children}
    </main></>
  );
}
export const Box = ({ title, children }: { title: string; children: ReactNode }) => <section className="card mt-6 bg-white px-5 py-5 sm:px-6"><h2 className="font-head mb-3 text-xl font-semibold">{title}</h2>{children}</section>;
export const None = ({ children }: { children: ReactNode }) => <p className="text-soft">{children}</p>;
/** A table on a wide screen; on a phone each row becomes a small list. */
export function Table({ head, rows }: { head: string[]; rows: { key: string; cells: ReactNode[] }[] }) {
  return (
    <table className="w-full text-left text-[15px] max-md:block"><thead className="max-md:sr-only"><tr className="text-soft">{head.map((h) => <th key={h} scope="col" className="pb-2 pr-4 font-medium">{h}</th>)}</tr></thead>
      <tbody className="max-md:block">{rows.map((r) => <tr key={r.key} className="border-t border-line align-top max-md:block max-md:py-3">{r.cells.map((c, i) => <td key={i} className="py-3 pr-4 [overflow-wrap:anywhere] max-md:flex max-md:gap-3 max-md:py-1 max-md:pr-0"><span aria-hidden className="w-24 flex-none text-soft md:hidden">{head[i]}</span><div className="min-w-0">{c}</div></td>)}</tr>)}</tbody></table>
  );
}
export function Pages({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages < 2 && page === 1) return null;
  return <nav aria-label="Pages" className="mt-5 flex flex-wrap items-center gap-3">{page > 1 && <Link className="btn btn-line btn-sm" href={href(page - 1)}>Back</Link>}<span className="text-soft">Page {page} of {pages}</span>{page < pages && <Link className="btn btn-line btn-sm" href={href(page + 1)}>Next</Link>}</nav>;
}
export const Log = ({ list, who = true }: { list: { id: string; admin: string; userId: string | null; what: string; why: string; createdAt: string; email: string | null }[]; who?: boolean }) => !list.length ? <None>No changes yet.</None> : (
  <Table head={["When", "What", ...(who ? ["Customer"] : []), "Reason", "Done by"]} rows={list.map((c) => ({ key: c.id, cells: [when(Number(c.createdAt), true), c.what, ...(who ? [c.userId ? <Link key="c" className="font-semibold underline" href={`/admin/customers/${c.userId}`}>{c.email}</Link> : "Deleted account"] : []), c.why || "None given", c.admin] }))} />
);
export const money = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: paise % 100 ? 2 : 0 })}`;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export type Query = Promise<Record<string, string | string[] | undefined>>;
