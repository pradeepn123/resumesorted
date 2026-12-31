import { Legal } from "@/components/site/Legal";
import { lasts, PLANS } from "@/lib/plans";
import { REWARDS } from "@/lib/rewards";
import { SITE } from "@/lib/site";
import { seo } from "@/lib/seo";
export const metadata = seo({ title: "Terms", description: "The terms for using ResumeSorted to build and download resumes.", path: "/terms" });
// A starting point. Have a lawyer review it before you take payments.
export default function Page() { return <Legal title="Terms" parts={[
  ["Your resume is yours", "You own what you write. We store it only so you can use it here."],
  ["Your account", "An account is for one person and can be open on one device at a time. Logging in on another device logs you out on the first. Do not share your login."],
  ["Paying", `Prices are shown before you pay. A payment is made once and never renews. If a download you paid for does not work, write to ${SITE.email} and we will fix it or refund you.`],
  [PLANS.single.name, `This plan lets you download the resume you paid for in 1 template, as often as you like, for ${lasts("single")} from when you pay. You choose the template, and your first download fixes it while the plan runs. The cover letter made with that resume is included, in the same template. You can still edit the text, photo, colours and font. To download another resume or template, or this one after the time ends, choose a plan again.`],
  [PLANS.pass.name, `This plan lets you download in up to ${PLANS.pass.templates} templates for ${lasts("pass")} from when you pay. Each resume counts once for each template you download it in, together with the cover letter made with it. When all ${PLANS.pass.templates} are used, resumes you downloaded stay in those templates while the plan runs.`],
  ["The name on a resume", "A plan is for your own resumes. The first time you download one, the name on it is fixed while your plan runs. You can still correct the spelling or add a part of your name. If your name has changed, write to us."],
  ["Invite points", `You get ${REWARDS.perFriend} points when someone new creates an account through your link, and they get ${REWARDS.welcome}. One point is 1% off a payment, up to ${REWARDS.maxOff}%. Points are not money and cannot be sold or moved. We may remove points earned with fake or repeated accounts.`],
  ["Be honest", "You are responsible for what your resume says. Edit example text and ready-made phrases so they are true for you."],
  ["AI writing", "The AI can make mistakes. Check every line it writes before you use it."],
  ["No promise of a job", "The score and suggestions are general advice. We cannot promise interviews or offers."],
  ["Fair use", "Do not use the site to break the law, attack the service or collect other people's details."],
  ["Changes", `The service may change. Keep a downloaded copy of anything important. Questions go to ${SITE.email}.`],
]} />; }
