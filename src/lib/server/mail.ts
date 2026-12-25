import nodemailer from "nodemailer";
import { SITE } from "../site";

const { RESEND_API_KEY: RESEND, BREVO_API_KEY: BREVO, SMTP_URL, MAIL_FROM, NODE_ENV } = process.env;
/** Resend and Brevo work over the web, so they also work on hosts that block email ports, such as Render's free plan.
 *  Resend needs your own domain. Brevo also sends for an address without one, but those emails land in spam more often. */
export const mailReady = Boolean(((RESEND || BREVO) && MAIL_FROM) || SMTP_URL);
/** New accounts must confirm their email first. Not with Brevo, because an email lost in spam would lock a new customer out. */
export const mustConfirm = Boolean((RESEND && MAIL_FROM) || (SMTP_URL && !(BREVO && MAIL_FROM)));
const parts = (from: string) => { const m = /^\s*"?(.*?)"?\s*<([^>]+)>\s*$/.exec(from); return { name: m?.[1] || SITE.name, email: (m?.[2] ?? from).trim() }; };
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
  if (BREVO && MAIL_FROM) {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST", signal: AbortSignal.timeout(15000),
      headers: { "content-type": "application/json", accept: "application/json", "api-key": BREVO },
      body: JSON.stringify({ sender: parts(MAIL_FROM), to: [{ email: to }], subject, textContent: text }),
    });
    if (!r.ok) { console.error("Brevo refused an email:", r.status, (await r.text()).slice(0, 200)); throw new Error("email"); }
    return;
  }
  await nodemailer.createTransport(SMTP_URL).sendMail({ from: MAIL_FROM ?? SITE.email, to, subject, text });
}
