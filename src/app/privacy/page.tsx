import { Legal } from "@/components/site/Legal";
import { JOBS_ON, SITE } from "@/lib/site";
import { seo } from "@/lib/seo";
export const metadata = seo({ title: "Privacy policy", description: "What ResumeSorted stores, why, and how to delete your resumes and account.", path: "/privacy" });
// Describes what the code does today. Have a lawyer review it, and update it when you add analytics or AI.
export default function Page() { return <Legal title="Privacy policy" parts={[
  ["What we keep", "If you create an account: your name, your email, a scrambled form of your password that cannot be read back, the resumes you save, and the name on a resume when you first download it. If you log in with Google, Google gives us your name, email and profile picture instead of a password. We also keep a record of where you are logged in, including the IP address and browser type, to keep the account secure."],
  ["Without an account", "Your resumes stay in your own browser and are not saved by us."],
  ["Files you import or check", "A file is read in memory to pull out the text, then dropped. We do not keep it. The result of a check stays in your browser tab until you close it."],
  ["AI writing", "When you press an AI button, the resume or cover letter text it needs, the job and company in your letter, any job ad you pasted and your request are sent to Groq, a company in the United States that runs the AI for us. Its terms do not allow it to train AI on your text, and it may keep a copy for up to 30 days to keep its service safe. We leave out your contact details, except in a first draft, where we send exactly what you typed. Nothing is sent if you do not use it."],
  ...(JOBS_ON ? [["Job search", "When you search for jobs, the job title, the place and sometimes the skills in the search boxes are sent to Adzuna, the company that lists the jobs. Your name, contact details and resume are not sent. The experience you choose stays in your browser. If you open a job, you go to Adzuna's site, which has its own privacy policy."] as [string, string]] : []),
  ["Payments", "Razorpay handles payments. We never see your card or UPI details. We keep a record of what was bought, when, and the payment number. If you delete your account we keep that record for our accounts, without your name or email."],
  ["Invites", "If you join through a friend's link, we keep a record that their account invited yours, so you both get your points. Your friend sees how many people joined, not who. The record goes when either account is deleted."],
  ["Cookies", "We use a cookie that keeps you logged in. If you open a friend's invite link, another one remembers the invite for 30 days. There are no advertising or tracking cookies."],
  ["Who sees it", "We do not sell your details or show your resume to employers. The companies that host our site and send our emails handle data for us."],
  ["Deleting your data", `Delete a resume from My resumes, or delete your account and everything in it from Account settings. For anything else, write to ${SITE.email}.`],
]} />; }
