import { Bill } from "@/components/site/Bill";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { Finish } from "@/components/site/Finish";
import { FollowButton, Hero } from "@/components/site/Hero";
import { Questions, type Question } from "@/components/site/Questions";
import { Story } from "@/components/site/Story";
import { Wheel } from "@/components/site/Wheel";
import { JsonLd } from "@/components/site/JsonLd";
import { AI_FREE, DRAFT_COST } from "@/lib/ai";
import { lasts, PLANS } from "@/lib/plans";
import { HOME, seo } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { TEMPLATES } from "@/lib/templates";

export const metadata = seo({ title: `Online resume builder with AI and ATS check | ${SITE.name}`, whole: true, path: "/", description: `Build a resume online with AI help, ${TEMPLATES.length} templates and a free ATS check. For freshers and experienced people. Free to build, ₹${PLANS.single.price} to download.` });
const ABOUT = { "@context": "https://schema.org", "@graph": [
  { "@type": "Organization", "@id": `${HOME}/#org`, name: SITE.name, url: HOME, logo: `${HOME}/logo.png` },
  { "@type": "WebSite", "@id": `${HOME}/#site`, name: SITE.name, url: HOME, inLanguage: "en-IN", publisher: { "@id": `${HOME}/#org` } },
  { "@type": "WebApplication", name: SITE.name, url: HOME, applicationCategory: "BusinessApplication", operatingSystem: "Any", description: "Online resume builder with AI writing help, templates and a resume checker.", offers: Object.values(PLANS).map((p) => ({ "@type": "Offer", price: p.price, priceCurrency: "INR", url: `${HOME}/pricing` })), publisher: { "@id": `${HOME}/#org` } },
] };

const ASKED: Question[] = [
  { ask: "Is it free?", short: "Free to build. Pay once to download.", more: `Building, checking and saving cost nothing. Downloading costs ₹${PLANS.single.price} in 1 template for ${lasts("single")}, or ₹${PLANS.pass.price} in ${PLANS.pass.templates} templates for ${lasts("pass")}. You pay once and nothing renews.`, go: ["/pricing", "See pricing"] },
  { ask: "How does the AI help?", short: "It turns your words into a first draft.", more: `Describe yourself, or use it beside any text box to improve that part. It leaves blanks for details it does not know, so read every line before you use it. A free account includes ${AI_FREE} AI requests, and a first draft uses ${DRAFT_COST}.`, go: ["/create/ai", "Write with AI"] },
  { ask: "Do I need an account to start?", short: "No. Start straight away.", more: "Your work is kept in this browser. When you create an account, it moves in with you and you can open it on any device.", go: ["/create", "Start my resume"] },
  { ask: "Can I use the resume I already have?", short: "Yes. Bring it with you.", more: "Import a PDF, Word, Excel or text file, or your LinkedIn profile saved as a PDF. We sort it into sections and you check each one, because unusual layouts can put a line in the wrong place. If your PDF is a scan, paste the text instead.", go: ["/import", "Import a resume"] },
  { ask: "What does the score mean?", short: "How well it follows common resume advice.", more: "It also checks whether application software (ATS) can read your file. One-column templates are the safest for that. Every employer’s software is different, so no website can give you an official ATS score or predict how an employer will rate you.", go: ["/checker", "Check my resume"] },
];

export default function Home() {
  return (
    <div className="overflow-clip pb-[84px] md:pb-0">
      <JsonLd data={ABOUT} />
      <SiteHeader />
      <main>
        <Hero />
        <FollowButton />
        <Story />
        <Wheel />

        <Bill />
        <Questions items={ASKED} />
        <Finish />
      </main>
      <SiteFooter start={false} />
    </div>
  );
}
