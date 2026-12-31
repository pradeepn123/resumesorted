import { Check, X } from "lucide-react";
import Link from "next/link";
import { Faq } from "@/components/site/Faq";
import { lasts, PLANS } from "@/lib/plans";
import { SITE } from "@/lib/site";

const { single, pass } = PLANS;
const H = ({ children }: { children: string }) => <h2 className="display text-[clamp(28px,3.2vw,42px)]">{children}</h2>;
const ROWS = [
  ["Price", `₹${single.price}, paid once`, `₹${pass.price}, paid once`],
  ["Templates you can download", "1, for the resume you pay for", `${pass.templates}, for one resume or several`],
  ["Changing the template", "Until your first download", `Until you have used all ${pass.templates}`],
  ["Time to download", lasts("single"), lasts("pass")],
  ["Downloading the same one again", "Free in that time", "Free in that time"],
  ["PDF and Word", "Both", "Both"],
  ["Editing text, photo and colours", "Always", "Always"],
  ["AI requests added", String(single.ai), String(pass.ai)],
  ["Renews by itself", "Never", "Never"],
];
const YES = ["Fix a spelling mistake: Rahul Shrama to Rahul Sharma", "Add your surname, middle name or an initial", "Change capitals or the order of your names"];
const NO = ["Put in another person’s name: Rahul Sharma to Vikram Singh", "Leave the name empty", "Lend the resume to a friend to fill in and download"];
const ASK = [
  ["Can I edit my resume after I download it?", `Yes. Change the text, photo, colours or font whenever you like, then download it again free while your time runs. Only the name and the template have a limit.`],
  ["Can I change the template after I download?", `With ₹${single.price}, no: your first download fixes it. With ₹${pass.price}, yes, until you have downloaded in ${pass.templates} templates. After that you can make a copy of your resume in another template and pay for the copy.`],
  ["I want to make a resume for someone else. What do I do?", `Make a new resume for them. Pay ₹${single.price} for the new one. If you have the ₹${pass.price} plan, it uses 1 of your ${pass.templates} templates.`],
  ["What happens when my time ends?", "Nothing is charged. Your resume stays in your account and you can still edit it. To download it again, choose a plan again. Files you already saved are yours to keep."],
  ["My name has really changed. Can you help?", `Yes. Write to ${SITE.email} from the email address of your account.`],
  ["Can I use my account on two devices?", "Yes, but on one at a time. Logging in on a second device logs you out on the first. Your resumes and your plan move with you."],
  ["I paid but cannot download. What now?", `Reload this page first, because a payment can take a minute to arrive. Still not working? Write to ${SITE.email} with your payment ID. If we cannot fix it, we return your money.`],
] as const;
/** Every rule about downloading, in one place. */
export function Details() {
  return (
    <div className="space-y-[clamp(48px,6vw,80px)] pb-24 pt-[clamp(48px,6vw,80px)]">
      <section><H>What each plan lets you do</H>
        <div className="card mt-6 overflow-hidden bg-white"><table className="w-full table-fixed text-left max-sm:text-[15px]"><thead><tr className="border-b border-line"><th className="px-4 py-4 font-medium text-soft sm:px-7"><span className="sr-only">What you get</span></th>{[single, pass].map((p) => <th key={p.name} scope="col" className="px-3 py-4 sm:px-5 sm:text-lg">{p.name}</th>)}</tr></thead>
          <tbody>{ROWS.map(([k, a, b]) => <tr key={k} className="border-b border-line last:border-0"><th scope="row" className="px-4 py-3.5 font-medium text-soft sm:px-7">{k}</th><td className="px-3 py-3.5 sm:px-5">{a}</td><td className="px-3 py-3.5 sm:px-5">{b}</td></tr>)}</tbody></table></div>
      </section>
      <section><H>The name on your resume</H>
        <p className="mt-4 max-w-[62ch] text-lg text-soft">Each resume you download is for one person. The first download fixes the name on it. After that, the resume can only be downloaded under that name for as long as your plan runs.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">{([["You can still", YES, true], ["You cannot", NO, false]] as const).map(([t, list, ok]) => <div key={t} className={`card p-6 sm:p-7 ${ok ? "bg-mint" : "bg-peach"}`}><h3 className="font-head text-xl font-semibold">{t}</h3><ul className="mt-4 space-y-3">{list.map((x) => <li key={x} className="flex gap-3"><span className="mt-0.5 grid size-5 flex-none place-items-center rounded-full bg-ink text-white">{ok ? <Check className="size-3" strokeWidth={4} aria-hidden /> : <X className="size-3" strokeWidth={4} aria-hidden />}</span>{x}</li>)}</ul></div>)}</div>
      </section>
      <section className="grid items-start gap-8 lg:grid-cols-[1fr_1.7fr]"><div><H>Good to know</H><p className="mt-4 text-soft">Read the <Link className="font-semibold text-ink underline" href="/refunds">refund policy</Link> and <Link className="font-semibold text-ink underline" href="/terms">terms</Link>, or <Link className="font-semibold text-ink underline" href="/contact">write to us</Link>.</p></div><Faq items={ASK} /></section>
    </div>
  );
}
