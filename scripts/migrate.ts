import { runMigrations } from "../src/lib/server/auth";
import { db } from "../src/lib/server/db";
import { mailReady } from "../src/lib/server/mail";
import { payReady } from "../src/lib/server/pay";

// Said once at every start on a live site, so the host's log shows what is still missing.
if (process.env.NODE_ENV === "production") {
  if (!process.env.BETTER_AUTH_SECRET) { console.error("BETTER_AUTH_SECRET is not set."); process.exit(1); }
  const off = [!payReady && "payments (visitors cannot download)", !mailReady && "email (no password resets)", !process.env.GROQ_API_KEY && "AI writing", !(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY) && "job search", !process.env.NEXT_PUBLIC_CONTACT_EMAIL && "a contact address"].filter(Boolean);
  if (off.length) console.log(`Not set up yet: ${off.join(", ")}.`);
}
runMigrations().then(() => { console.log("Database is up to date."); return db.destroy(); }).catch((e) => { console.error("The database could not be set up:", e.message); process.exit(1); });
