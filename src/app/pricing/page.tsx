import { CreditCard, RotateCcw, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { Compare } from "@/components/site/Compare";
import { Faq } from "@/components/site/Faq";
import { PageTop } from "@/components/site/PageTop";
import { Prices } from "@/components/site/Prices";
import { Title } from "@/components/site/Seen";
import { AI_FREE, DRAFT_COST } from "@/lib/ai";
import { lasts, PLANS } from "@/lib/plans";
import { REWARDS } from "@/lib/rewards";
import { seo } from "@/lib/seo";

const { single, pass } = PLANS;
export const metadata = seo({ title: "Pricing", description: `Build your resume free. Pay ₹${single.price} once to download it. No subscription.`, path: "/pricing" });
/** From this many templates, the pass costs less than paying for each. */
const WORTH = Math.floor(pass.price / single.price) + 1;
const TRUST = [
  [CreditCard, "Pay your way", "UPI, cards and net banking. Razorpay takes the payment, and we never see your card number."],
  [ShieldCheck, "See it first", "Build and read your whole resume before you decide to pay."],
  [RotateCcw, "Fixed or refunded", "If a download you paid for does not work, we fix it or return your money."],
] as const;
const FAQ = [
  ["Which one should I choose?", `If one design is enough, pay ₹${single.price}. The ₹${pass.price} plan gives you ${lasts("pass")}, ${pass.templates} templates and more AI requests. It costs less than paying one by one when you need ${WORTH}${WORTH < pass.templates ? " or more" : ""}.`],
  ["Do I pay again when I change my resume?", `No. You can edit the text, photo, colours and font, and download it again in the same template as often as you like, for ${lasts("single")} with ₹${single.price} or ${lasts("pass")} with ₹${pass.price}.`],
  ["Can I change the template after I pay?", `Yes, until you download. With ₹${single.price}, your first download fixes the template. With ₹${pass.price}, each new template you download uses 1 of your ${pass.templates}. After that, make a copy of your resume and pay for the copy to use another template.`],
  [`How many resumes can I make?`, `As many as you like, up to 100 in your account. Making them is free. The plan decides what you can download: one resume in 1 template for ₹${single.price}, or ${pass.templates} templates for ₹${pass.price}, used for one resume or for different ones.`],
  ["What happens when my time ends?", `Nothing is charged. Your resumes stay in your account and you can still edit them. To download one again, choose a plan again. Files you already downloaded are yours to keep.`],
  ["Can I change the name on my resume later?", "Small corrections, yes, such as spelling or adding your surname. After the first download you cannot change it to another person's name while the plan runs. Everything else can be edited."],
  ["Is this a subscription?", "No. Each payment is made once and nothing renews, so there is nothing to cancel."],
  ["Is the cover letter included?", "Yes. Each resume can have one cover letter in the same template. It uses the same place in your plan, so there is nothing extra to pay. For another job, change the letter and download it again."],
  ["What do I get without paying?", `Everything except the download: every template, importing, the score, job ad matching and ${AI_FREE} AI requests with a free account.`],
  ["What counts as an AI request?", `Each time you ask the AI to write, improve or proofread something. A complete first draft counts as ${DRAFT_COST}. The requests that come with a payment are added to the ones you have left.`],
  ["Can I get a discount?", `Yes. Share your invite link. You get ${REWARDS.perFriend}% off for each friend who joins, up to ${REWARDS.maxOff}% off one payment, and your friend gets ${REWARDS.welcome}% off too.`],
] as const;
export default function Page() {
  return (<><SiteHeader /><main>
    <PageTop title={`Build it free. Pay ₹${single.price} to download`}>One payment, no subscription. Nothing renews, so there is nothing to cancel.</PageTop>
    <div className="wrap py-14">
      <Prices />
      <ul className="mt-10 grid gap-x-10 gap-y-7 md:grid-cols-3">{TRUST.map(([Icon, t, d]) => <li key={t} className="flex gap-4"><Icon className="mt-0.5 size-6 flex-none" aria-hidden /><p><b className="block text-lg">{t}</b><span className="text-soft">{d}</span></p></li>)}</ul>
      <p className="mt-6 text-soft">Read the <Link className="font-semibold text-ink underline" href="/refunds">refund policy</Link>.</p>
    </div>
    <section className="wrap pb-20 pt-8"><div className="mb-9"><Title>Compare the plans</Title></div><Compare /></section>
    <section className="wrap grid gap-5 pb-20 lg:grid-cols-2">
      <div className="card flex flex-col items-start gap-5 bg-lime px-8 py-7"><p className="text-lg"><b className="font-head block text-2xl font-semibold">Already have a resume?</b>Import your file or LinkedIn profile, and see it in a new design before you pay.</p><Link className="btn btn-main mt-auto" href="/import">Import my resume</Link></div>
      <div className="card flex flex-col items-start gap-5 bg-lilac px-8 py-7"><p className="text-lg"><b className="font-head block text-2xl font-semibold">Invite friends, pay less</b>You get {REWARDS.perFriend}% off for each friend who joins, up to {REWARDS.maxOff}% off a payment.</p><Link className="btn btn-main mt-auto" href="/invite">Get your link</Link></div>
    </section>
    <section className="wrap grid items-start gap-10 pb-24 lg:grid-cols-[1fr_1.4fr]"><div className="lg:sticky lg:top-28"><Title>Questions about paying</Title><p className="mt-6 text-lg">Something else? <Link className="font-semibold underline" href="/contact">Write to us</Link></p></div><Faq items={FAQ} /></section>
  </main><SiteFooter /></>);
}
