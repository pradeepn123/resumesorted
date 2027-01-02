import Link from "next/link";
import { Box, gate, one, type Query, Shell, Table } from "@/components/admin/Shell";
import { when } from "@/lib/admin";
import { hidden } from "@/lib/seo";
import { daily } from "@/lib/server/visits";
export const metadata = hidden("Page");
const whole = (n: number | null) => (n === null ? "None yet" : String(Math.round(n * 10) / 10)), date = (day: string) => when(new Date(`${day}T12:00:00+05:30`));
export default async function Page({ searchParams }: { searchParams: Query }) {
  const stop = await gate(); if (stop) return stop;
  const asked = Number(one((await searchParams).days)), days = [7, 30, 90].includes(asked) ? asked : 7, d = await daily(days), all = d.sum("visit");
  const way = [["Visited the site", "visit"], ["Worked on a resume or letter", "start"], ["Opened the download page", "checkout"], ["Pressed Pay", "pay"], ["Downloaded a file", "download"]] as const;
  return (
    <Shell title="Visitors" at="/admin/visitors">
      <nav aria-label="Which days" className="flex flex-wrap gap-2">{[7, 30, 90].map((n) => <Link key={n} href={`/admin/visitors?days=${n}`} aria-current={n === days ? "true" : undefined} className={`btn btn-sm ${n === days ? "btn-main" : "btn-line"}`}>Last {n} days</Link>)}</nav>
      <Box title="From first visit to download">
        <Table head={["Step", "People", "Share of visitors"]} rows={way.map(([name, k]) => ({ key: k, cells: [name, <b key="n">{d.sum(k)}</b>, all ? `${Math.round((d.sum(k) / all) * 100)}%` : "No visitors yet"] }))} />
        <p className="mt-4">Average clicks before the first download: <b>{whole(d.clicks)}</b></p>
      </Box>
      <Box title="Day by day">
        <Table head={["Day", "Visitors", "Pages opened", "New accounts", "Worked on one", "Download page", "Pressed Pay", "Paid", "Downloaded", "Files", "Clicks to download"]} rows={d.rows.map((r) => ({ key: r.day, cells: [date(r.day), <b key="v">{r.visit}</b>, r.views, r.joined, r.start, r.checkout, r.pay, r.paid, r.download, r.files, whole(r.clicks)] }))} />
      </Box>
      <p className="mt-4 max-w-[70ch] text-[15px] text-soft">{d.began ? `Counting began on ${date(d.began)}. ` : "Nobody has been counted yet. "}Days follow India time. Someone who comes back on another day, or uses another phone or browser, counts again. Your own visits are left out while you are logged in, and so are search engine robots.</p>
    </Shell>
  );
}
