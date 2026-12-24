import nodemailer from "nodemailer";
import { SITE } from "../site";

const { RESEND_API_KEY: RESEND, SMTP_URL, MAIL_FROM, NODE_ENV } = process.env;
/** Resend works over the web, so it also works on hosts that block email ports, such as Render's free plan. */
export const mailReady = Boolean((RESEND && MAIL_FROM) || SMTP_URL);
export async function sendMail(to: string, subject: string, text: string) {
  if (!mailReady) {
    // Links in emails are secrets, so they are only printed while developing.
    if (NODE_ENV !== "production") console.log(`\n[email not set up] ${subject}\n${text}\n`);
    else console.error("An email was not sent: email is not set up.");
    return;
  }
  if (RESEND && MAIL_FROM) {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(15000),
      headers: { "content-type": "application/json", authorization: `Bearer ${RESEND}` },
      body: JSON.stringify({ from: MAIL_FROM, to, subject, text }),
    });
    if (!r.ok) { console.error("Resend refused an email:", r.status, (await r.text()).slice(0, 200)); throw new Error("email"); }
    return;
  }
  await nodemailer.createTransport(SMTP_URL).sendMail({ from: MAIL_FROM ?? SITE.email, to, subject, text });
}
