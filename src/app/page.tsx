import Link from "next/link";
import { ResumeThumb } from "@/components/resume/ResumePages";
import { Bento } from "@/components/site/Bento";
import { CheckDemo } from "@/components/site/CheckDemo";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { Examples } from "@/components/site/Examples";
import { FollowButton, Hero, MainButton } from "@/components/site/Hero";
import { ImportZone } from "@/components/site/ImportZone";
import { Mark } from "@/components/site/Logo";
import { Prices } from "@/components/site/Prices";
import { Seen, Title } from "@/components/site/Seen";
import { Showcase } from "@/components/site/Showcase";
import { AI_FREE, DRAFT_COST } from "@/lib/ai";
import { PLANS } from "@/lib/plans";
import { REWARDS } from "@/lib/rewards";
import { analystSample, developerSample, studentSample } from "@/lib/sample";
import { designFor, TEMPLATES } from "@/lib/templates";

const FAQ = [
  ["Is it free?", `Building, checking and saving are free. Downloading costs ₹${PLANS.single.price} once for one resume, or ₹${PLANS.pass.price} for up to ${PLANS.pass.resumes} different resumes in ${PLANS.pass.days} days. Nothing renews.`],
  ["Can I get a discount?", `Yes. Invite friends with your own link. For each friend who joins you get ${REWARDS.perFriend}% off, up to ${REWARDS.maxOff}% off one payment. Your friend gets ${REWARDS.welcome}% off too.`],
  ["How does the AI help?", `Describe yourself and it writes a first draft, or use it beside any text box to write or improve that part. It works from what you tell it and leaves blanks for details it does not know. Read every line before you use it. A free account includes ${AI_FREE} AI requests; a first draft uses ${DRAFT_COST}.`],
  ["Do I need an account to start?", "No. Start straight away and your work is kept in this browser. When you create an account, it moves in with you and you can open it on any device."],
  ["Can I use the resume I already have?", "Yes. Import a PDF, Word, Excel or text file and it is sorted into sections. Read through each one, because unusual layouts can put a line in the wrong place. Scanned PDFs have no text to read, so paste the text instead."],
  ["Which templates work best with application software?", `The one-column designs: ${TEMPLATES.filter((t) => t.ats).map((t) => t.name).join(", ").replace(/, (\w+)$/, " and $1")}. The PDF contains real text, not a picture. Some employers prefer no photo, and you can hide yours in one click.`],
  ["What does the score mean?", "It is a checklist of common resume advice, including whether application software (ATS) can read your file. Every employer’s software is different, so no website can give you an official ATS score. It is not a prediction of how any employer will rate you."],
];
const STEPS = [
  ["Tell us about you", "Type it, describe it to the AI, or import the resume you have."],
  ["Improve the lines", "Follow the score and let the AI suggest stronger wording."],
  ["Choose a design", "Change the template, colour, font and spacing."],
  ["Download and apply", `Pay ₹${PLANS.single.price} once and take the PDF or Word file.`],
];
const TICKER = ["Import PDF, Word or Excel", `${TEMPLATES.length} designs`, "AI help with the wording", `₹${PLANS.single.price} to download`, "No subscription"];
const FAN = [["horizon", analystSample(), "-14deg", "-46%"], ["atlas", developerSample(), "11deg", "46%"], ["orbit", studentSample(), "-2deg", "0%"]] as const;
const band = "py-[clamp(72px,9vw,136px)]";
const edge = "px-[clamp(8px,1.2vw,18px)]";
/** Heading on the left, a sentence on the right. */
const Head = ({ title, text }: { title: string; text: string }) => <div className="mb-[clamp(32px,4.5vw,64px)] grid items-end gap-x-14 gap-y-5 lg:grid-cols-[1.35fr_1fr]"><Title>{title}</Title><p className="max-w-[30em] text-lg leading-relaxed opacity-75 lg:justify-self-end">{text}</p></div>;

export default function Home() {
  return (
    <div className="overflow-clip pb-[84px] md:pb-0">
      <SiteHeader />
      <main>
        <Hero />
        <FollowButton />
        <div className="border-y border-ink/10 bg-white py-5" aria-hidden><p className="slide font-head flex w-max gap-10 whitespace-nowrap text-[clamp(20px,2vw,28px)] font-semibold tracking-[-.02em]">{[...TICKER, ...TICKER, ...TICKER].map((t, i) => <span key={i} className="flex items-center gap-10">{t}<Mark className="size-7" /></span>)}</p></div>

        <section className={`wrap ${band}`}><Head title="Your first reader will skim it" text="So every line has to be clear and easy to find. These are the parts we help you get right." /><Bento /></section>

        <section className="pb-[clamp(72px,9vw,136px)]"><Showcase /></section>

        <section className={edge}><div className={`panel bg-sand ${band}`}><div className="wrap"><Head title="Watch the score climb" text="Click a line to rewrite it. The editor runs these same checks on your own resume while you type." /><CheckDemo /><div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3"><Link href="/checker" className="btn btn-main btn-lg go">Check the resume you have</Link><p className="text-soft">Free, and no account needed.</p></div></div></div></section>

        <section className={`${edge} pt-[clamp(8px,1.2vw,18px)]`}><div className={`panel on-dark bg-ink text-white ${band}`}><div className="wrap">
          <Head title="Four steps from notes to applying" text="Stop whenever you like. Your work is saved as you go, even without an account." />
          <Seen><ol className="relative grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            <li className="draw absolute left-[4%] right-[4%] top-[52px] hidden h-[3px] bg-lime lg:block" aria-hidden role="presentation" />
            {STEPS.map(([t, d], i) => <li key={t} className="card pop relative bg-coal p-7" style={{ animationDelay: `${i * 0.18}s` }}><span className="font-head grid size-[52px] place-items-center rounded-full bg-lime text-xl font-bold text-ink">{i + 1}</span><h3 className="font-head mt-10 text-2xl font-semibold tracking-[-.02em]">{t}</h3><p className="mt-2 leading-relaxed text-white/70">{d}</p></li>)}
          </ol></Seen>
          <MainButton className="btn-lime mt-10" />
        </div></div></section>

        <section className={`wrap ${band}`}><Head title="Start from a finished example" text="Open one that looks like you, then replace the words with your own." /><Examples /></section>

        <section className={edge}><div className="panel bg-lilac"><div className="wrap grid items-center gap-10 py-[clamp(56px,7vw,110px)] lg:grid-cols-2 lg:gap-16"><div><Title>Already have a resume? Improve it</Title><p className="mt-5 max-w-[30em] text-lg leading-relaxed">Your jobs, degrees, projects and skills are sorted into sections you can edit. Then choose a new design.</p></div><ImportZone /></div></div></section>

        <section className={`wrap ${band}`}><Head title="Pay once, only to download" text="See your whole resume before you pay. There is no subscription, so there is nothing to cancel." /><Prices /></section>

        <section id="questions" className={edge}><div className={`panel bg-sand ${band}`}><div className="wrap grid items-start gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="lg:sticky lg:top-28"><Title>Questions people ask</Title><p className="mt-6 text-lg">Something else? <Link className="font-semibold underline" href="/contact">Write to us</Link></p></div>
          <div className="space-y-3">{FAQ.map(([q, a], i) => <details key={q} open={!i} className="card group bg-white"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 text-lg font-semibold [&::-webkit-details-marker]:hidden">{q}<span className="grid size-9 flex-none place-items-center rounded-full bg-cream text-2xl font-normal leading-none transition group-open:rotate-45 group-open:bg-lime" aria-hidden>+</span></summary><p className="max-w-[62ch] px-6 pb-7 leading-relaxed text-soft">{a}</p></details>)}</div>
        </div></div></section>

        <section className={`${edge} py-[clamp(8px,1.2vw,18px)]`}><div className="panel fanned relative grid overflow-clip bg-lime lg:grid-cols-[1.1fr_1fr]">
          <div className="px-[clamp(24px,5vw,84px)] pb-6 pt-[clamp(56px,7vw,110px)] lg:pb-[clamp(56px,7vw,110px)]"><Title>Your next application starts here</Title><p className="mb-9 mt-5 max-w-[28em] text-lg leading-relaxed">Start without an account. Your work is saved in this browser as you go.</p><MainButton /></div>
          <div className="relative h-[300px] sm:h-[380px] lg:h-auto" aria-hidden>{FAN.map(([id, data, turn, x]) => <div key={id} className="absolute left-1/2 top-[14%] w-[min(300px,56vw)]" style={{ transform: `translateX(calc(-50% + ${x}))` }}><div className="fan paper origin-bottom overflow-hidden rounded-xl" style={{ rotate: turn }}><ResumeThumb resume={{ id, name: "", updatedAt: 0, design: designFor(id), data }} /></div></div>)}</div>
        </div></section>
      </main>
      <SiteFooter />
    </div>
  );
}
