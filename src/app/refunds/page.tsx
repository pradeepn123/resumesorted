import { Legal } from "@/components/site/Legal";
import { SITE } from "@/lib/site";
import { seo } from "@/lib/seo";
export const metadata = seo({ title: "Refunds and delivery", description: "How ResumeSorted delivers your resume download, and when you can get a refund.", path: "/refunds" });
// A starting point that matches the terms page. Decide what you want to promise before you take payments.
export default function Page() { return <Legal title="Refunds and delivery" parts={[
  ["What you get", "You pay to download a resume you made here, and the cover letter that goes with it, as a PDF and a Word file. Nothing is sent by post."],
  ["When you get it", "The download opens on the same page as soon as the payment is confirmed. If it does not, reload the page after a minute."],
  ["Try before you pay", "You can build, edit and see your whole resume before paying, so please check it first."],
  ["Refunds", `If a download you paid for does not work, or you were charged twice, write to ${SITE.email} with the email of your account and the date you paid. We will fix it or return your money to the way you paid.`],
  ["Cancelling", "Each payment is made once. Nothing renews, so there is nothing to cancel."],
]} />; }
