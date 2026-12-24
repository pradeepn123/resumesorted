import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { Prices } from "@/components/site/Prices";
import { PLANS } from "@/lib/plans";
import { REWARDS } from "@/lib/rewards";
import { PageTop } from "@/components/site/PageTop";
export const metadata: Metadata = { title: "Pricing", description: `Build your resume free. Pay ₹${PLANS.single.price} once to download it. No subscription.` };
export default function Page() {
  return (<><SiteHeader /><main>
    <PageTop title={`Build it free. Pay ₹${PLANS.single.price} to download`}>One payment, no subscription. Nothing renews, so there is nothing to cancel.</PageTop>
    <div className="wrap py-14"><Prices /><div className="card mt-5 flex flex-wrap items-center justify-between gap-4 bg-lilac px-8 py-6"><p className="text-lg"><b className="font-head block text-2xl font-semibold">Invite friends, pay less</b>You get {REWARDS.perFriend}% off for each friend who joins, up to {REWARDS.maxOff}% off a payment.</p><Link className="btn btn-main" href="/invite">Get your link</Link></div></div>
  </main><SiteFooter /></>);
}
