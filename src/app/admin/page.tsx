import { Box, gate, Log, money, None, Shell, Table } from "@/components/admin/Shell";
import { hidden } from "@/lib/seo";
import { overview } from "@/lib/server/admin";
import { daily } from "@/lib/server/visits";
// The title is also sent to people who are turned away, so it gives nothing away.
export const metadata = hidden("Page");
export default async function Page() {
  const stop = await gate(); if (stop) return stop;
  const [o, d] = await Promise.all([overview(), daily(1)]);
  const cards = [["Visitors today", d.sum("visit"), `${d.sum("start")} worked on a resume or letter`], ["Downloads today", d.sum("files"), `By ${d.sum("download")} ${d.sum("download") === 1 ? "person" : "people"}`], ["Customers", o.users, `${o.newUsers} new in the last 7 days`], ["Money collected", money(o.paise), `${money(o.weekPaise)} in the last 7 days`], ["Paid orders", o.orders, `${o.weekOrders} in the last 7 days`], ["Orders not paid", o.unpaid, "Checkout opened, no payment"], ["Resumes saved", o.resumes, "In customer accounts"], ["AI requests used", o.ai, "By all customers"]] as const;
  return (
    <Shell title="Overview" at="/admin">
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{cards.map(([name, n, note]) => <div key={name} className="card bg-white px-4 py-4 sm:px-6 sm:py-5"><dt className="text-soft">{name}</dt><dd className="font-head text-[clamp(24px,3vw,36px)] font-semibold">{n}</dd><dd className="text-[15px] text-soft">{note}</dd></div>)}</dl>
      <Box title="Money by plan">{o.plans.length ? <Table head={["Plan", "Orders", "Collected"]} rows={o.plans.map((p) => ({ key: p.name, cells: [p.name, p.n, money(p.paise)] }))} /> : <None>No payments yet.</None>}<p className="mt-3 text-[15px] text-soft">This is what customers paid. Razorpay&apos;s fees and any refunds are not taken off. Razorpay has the final amounts.</p></Box>
      <Box title="Latest changes by admins"><Log list={o.changes} /></Box>
    </Shell>
  );
}
