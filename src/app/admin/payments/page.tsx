import Link from "next/link";
import { CheckOrder } from "@/components/admin/Actions";
import { Box, gate, money, None, one, Pages, type Query, Shell, Table } from "@/components/admin/Shell";
import { when } from "@/lib/admin";
import { hidden } from "@/lib/seo";
import { payments, type Show, SHOWS } from "@/lib/server/admin";
export const metadata = hidden("Page");
const NAMES: Record<Show, string> = { paid: "Paid", unpaid: "Not paid", given: "Given free", all: "All" };
export default async function Page({ searchParams }: { searchParams: Query }) {
  const stop = await gate(); if (stop) return stop;
  const s = await searchParams, q = one(s.q), show = SHOWS.find((x) => x === one(s.show)) ?? (q.trim() ? "all" : "paid"), list = await payments(show, q, Number(one(s.page) || 1));
  const notes: Partial<Record<Show, string>> = { paid: "Real payments only. Test payments are under All.", unpaid: "Checkout was opened but not paid. Orders from deleted accounts are under All." };
  const href = (o: Record<string, string>) => `/admin/payments?${new URLSearchParams({ show, ...(q ? { q } : {}), ...o })}`;
  return (
    <Shell title="Payments" at="/admin/payments">
      <form className="flex flex-wrap items-end gap-3" action="/admin/payments"><div className="min-w-0 flex-1 sm:max-w-md"><label className="label" htmlFor="q">Order number, payment number or full email</label><input id="q" name="q" type="search" className="field" defaultValue={q} maxLength={100} /></div><button className="btn btn-main btn-sm">Search</button></form>
      <nav aria-label="Which payments" className="mt-5 flex flex-wrap gap-2">{SHOWS.map((x) => <Link key={x} href={href({ show: x })} aria-current={x === show ? "true" : undefined} className={`btn btn-sm ${x === show ? "btn-main" : "btn-line"}`}>{NAMES[x]}</Link>)}</nav>
      <Box title={`${list.total} ${list.total === 1 ? "order" : "orders"}`}>
        {notes[show] && <p className="mb-3 text-soft">{notes[show]}</p>}
        {list.rows.length ? <Table head={["Date", "Customer", "Plan", "Amount", "Status", "Numbers"]} rows={list.rows.map((p) => ({ key: p.orderId, cells: [when(Number(p.paidAt ?? p.createdAt), true), p.userId ? <Link key="u" className="font-semibold underline" href={`/admin/customers/${p.userId}`}>{p.email}</Link> : "Deleted account", p.plan, p.given ? "Free" : money(p.amount), p.given ? "Given" : p.paidAt ? (p.test ? "Test, no real money" : "Paid") : <CheckOrder key="c" orderId={p.orderId} />, p.given ? "None" : <>{p.orderId}{p.paymentId && <span className="block text-soft">{p.paymentId}</span>}</>] }))} /> : <None>No orders here.</None>}
        <Pages page={list.page} pages={list.pages} href={(n) => href({ page: String(n) })} />
      </Box>
    </Shell>
  );
}
