import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckOrder, GiveAi, GivePlan } from "@/components/admin/Actions";
import { Box, gate, Log, money, None, Shell, Table } from "@/components/admin/Shell";
import { GIFT, when } from "@/lib/admin";
import { hidden } from "@/lib/seo";
import { customer } from "@/lib/server/admin";
export const metadata = hidden("Page");
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const stop = await gate(); if (stop) return stop;
  const c = await customer((await params).id); if (!c) notFound();
  const { user: u } = c, name = u.name || u.email;
  const facts = [["Email", `${u.email} (${u.emailVerified ? "confirmed" : "not confirmed"})`], ["Joined", when(u.createdAt)], ["Logs in with", c.logins.join(" and ") || "Not known"], ["Resumes", c.resumes.length], ["AI requests", `${c.ai.left} left, ${c.ai.used} used`], ["Points", `${c.points}, from ${c.friends} invited ${c.friends === 1 ? "friend" : "friends"}`]] as const;
  return (
    <Shell title={name} at="/admin/customers">
      <Link className="tap font-semibold underline" href="/admin/customers">All customers</Link>
      <dl className="card mt-3 grid gap-x-8 gap-y-4 bg-white px-5 py-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">{facts.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-[15px] text-soft">{k}</dt><dd className="font-semibold [overflow-wrap:anywhere]">{v}</dd></div>)}</dl>
      <Box title="Plans">{c.plans.length ? <Table head={["Plan", "Paid", "Started", "Ends", "Templates used", "Order number"]} rows={c.plans.map((p) => ({ key: p.orderId, cells: [p.name, p.orderId.startsWith(GIFT) ? "Given free" : p.test ? `${money(p.amount)}, test only` : money(p.amount), when(p.paidAt), p.on ? when(p.until) : `Ended ${when(p.until)}`, `${p.used.length} of ${p.places}${p.used.length ? `: ${p.used.join(", ")}` : ""}`, p.orderId.startsWith(GIFT) ? "None" : p.orderId] }))} /> : <None>No plan yet.</None>}</Box>
      {c.unpaid.length > 0 && <Box title="Orders not paid"><p className="mb-3 text-soft">If this customer says they paid, check the order here. It unlocks only if Razorpay confirms the money was taken.</p><Table head={["Plan", "Price", "Opened", "Order number", "Check"]} rows={c.unpaid.map((p) => ({ key: p.orderId, cells: [p.name, money(p.amount), when(p.createdAt, true), p.orderId, <CheckOrder key="c" orderId={p.orderId} />] }))} /></Box>}
      <div className="grid gap-x-6 lg:grid-cols-2"><Box title="Give AI requests"><GiveAi userId={u.id} name={name} /></Box><Box title="Give a plan"><GivePlan userId={u.id} name={name} resumes={c.resumes.map((r) => ({ id: r.id, label: `${r.template}, edited ${when(r.updatedAt, true)}` }))} /></Box></div>
      <Box title="Changes by admins"><Log list={c.changes} who={false} /></Box>
    </Shell>
  );
}
