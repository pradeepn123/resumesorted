import Link from "next/link";
import { Box, gate, None, one, Pages, type Query, Shell, Table } from "@/components/admin/Shell";
import { when } from "@/lib/admin";
import { hidden } from "@/lib/seo";
import { customers } from "@/lib/server/admin";
export const metadata = hidden("Page");
export default async function Page({ searchParams }: { searchParams: Query }) {
  const stop = await gate(); if (stop) return stop;
  const s = await searchParams, q = one(s.q), list = await customers(q, Number(one(s.page) || 1));
  return (
    <Shell title="Customers" at="/admin/customers">
      <form className="flex flex-wrap items-end gap-3" action="/admin/customers"><div className="min-w-0 flex-1 sm:max-w-md"><label className="label" htmlFor="q">Name or email</label><input id="q" name="q" type="search" className="field" defaultValue={q} maxLength={100} /></div><button className="btn btn-main btn-sm">Search</button></form>
      <Box title={`${list.total} ${list.total === 1 ? "customer" : "customers"}${q.trim() ? " found" : ""}`}>
        {list.rows.length ? <Table head={["Customer", "Joined", "Plan now", "Resumes"]} rows={list.rows.map((u) => ({ key: u.id, cells: [<Link key="u" className="block" href={`/admin/customers/${u.id}`}><b className="underline">{u.name || "No name"}</b><span className="block text-soft">{u.email}</span></Link>, when(u.createdAt), u.plan ? `${u.plan}, until ${when(u.until)}` : "None", u.resumes] }))} /> : <None>Nobody matches. Check the spelling, or search for part of the email.</None>}
        <Pages page={list.page} pages={list.pages} href={(n) => `/admin/customers?${new URLSearchParams({ ...(q ? { q } : {}), page: String(n) })}`} />
      </Box>
    </Shell>
  );
}
