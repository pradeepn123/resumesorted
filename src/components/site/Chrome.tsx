import { Menu } from "lucide-react";
import Link from "next/link";
import { UserMenu } from "@/components/auth/UserMenu";
import { JOBS_ON, SITE } from "@/lib/site";
import { JobStart } from "./FootParts";
import { GlassBar } from "./GlassBar";
import { Wordmark } from "./Logo";

export const Logo = () => <Link href="/" aria-label={`${SITE.name}, home page`}><Wordmark /></Link>;
const shown = ([path]: readonly string[]) => JOBS_ON || path !== "/jobs";
const NAV = [["/templates", "Templates"], ["/cover-letter", "Cover letters"], ["/create/ai", "Write with AI"], ["/checker", "Checker"], ["/jobs", "Jobs"], ["/pricing", "Pricing"], ["/dashboard", "My resumes"]].filter(shown);
export function SiteHeader() {
  return (
    <header className="wrap sticky top-0 z-[60] h-[76px] pt-2.5">
      <GlassBar>
        <Logo />
        <div className="mx-auto hidden gap-x-4 whitespace-nowrap font-medium min-[1140px]:flex xl:gap-x-7">{NAV.map(([h, l]) => <Link key={h} className="nav-link py-2" href={h}>{l}</Link>)}</div>
        <div className="ml-auto min-[1140px]:ml-0"><UserMenu /></div>
        <details className="group relative min-[1140px]:hidden"><summary className="grid size-10 cursor-pointer list-none place-items-center rounded-full bg-white/60 group-open:bg-white [&::-webkit-details-marker]:hidden" aria-label="Menu"><Menu className="size-5" /></summary><div className="paper card absolute right-0 top-[54px] w-64 p-3 text-ink">{NAV.map(([h, l]) => <Link key={h} className="block rounded-xl px-4 py-3 text-lg font-medium hover:bg-cream" href={h}>{l}</Link>)}</div></details>
      </GlassBar>
    </header>
  );
}
const FOOT = [
  ["Make a resume", ["/create", "Step by step"], ["/create/ai", "Write with AI"], ["/checker", "Resume checker"], ["/jobs", "Find jobs"], ["/import", "Import a resume"], ["/templates", "Templates"], ["/cover-letter", "Cover letters"]],
  ["Resume help", ["/resume-examples", "Resume examples"], ["/resume-format-for-freshers", "Format for freshers"], ["/ats-friendly-resume", "ATS-friendly resume"]],
  ["Your account", ["/dashboard", "My resumes"], ["/invite", "Invite friends"], ["/pricing", "Pricing"], ["/#questions", "Questions"], ["/contact", "Contact us"]],
  ["The small print", ["/privacy", "Privacy policy"], ["/terms", "Terms"], ["/refunds", "Refunds"]],
] as const;
/** `start` shows the box that begins an AI draft. The home page has its own ending. */
export function SiteFooter({ start = true }: { start?: boolean }) {
  return (
    <footer className="wrap pb-[clamp(14px,2vw,28px)]">
      <div className="panel overflow-clip bg-white">
        {start && <div className="inner pt-[clamp(24px,3.4vw,48px)]"><JobStart /></div>}
        <div className="inner grid grid-cols-2 gap-x-5 gap-y-9 py-[clamp(36px,5vw,72px)] sm:grid-cols-3 sm:gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1"><p className="font-head max-w-[13em] text-[clamp(24px,2.2vw,32px)] font-semibold leading-tight tracking-[-.02em]">{SITE.tagline}</p></div>
          {FOOT.map(([t, ...links]) => <div key={t} className="group/list max-sm:last:col-span-2"><h2 className="text-[15px] text-soft">{t}</h2><ul className="mt-3 space-y-0.5 max-sm:group-last/list:flex max-sm:group-last/list:flex-wrap max-sm:group-last/list:gap-x-6 max-sm:group-last/list:space-y-0 sm:space-y-1.5">{links.filter(shown).map(([h, l]) => <li key={h}><Link className="nav-link inline-block py-1.5 text-[17px] sm:py-0.5 font-medium" href={h}>{l}</Link></li>)}</ul></div>)}
        </div>
        <div className="inner"><p className="border-t border-line py-6 text-[15px] text-soft">© {new Date().getFullYear()} {SITE.name}</p></div>
      </div>
    </footer>
  );
}
