import { betterAuth, type BetterAuthOptions } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { COOKIE } from "../rewards";
import { isAdminEmail } from "../admin";
import { SITE } from "../site";
import { db, migrate, ready } from "./db";
import { mustConfirm, sendMail } from "./mail";
import { joined } from "./rewards";

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, NODE_ENV } = process.env;
export const googleReady = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

/** "setup" shows the button while developing, with a note that the keys are missing. Never on a live site. */
export type GoogleState = "on" | "setup" | "off";
export const googleState: GoogleState = googleReady ? "on" : NODE_ENV === "production" ? "off" : "setup";

/** Render tells the site its own address; set BETTER_AUTH_URL once you have your own domain. */
export const siteUrl = process.env.BETTER_AUTH_URL || process.env.RENDER_EXTERNAL_URL;

/** Google has just proved who owns this address. An account made with it but never confirmed may be a stranger's, so its
 *  password and logins end before the owner is let in. Without this, whoever made it could read the owner's resumes. */
async function claimByGoogle(p: { email?: string; email_verified?: boolean }) {
  if (!p.email || p.email_verified !== true) return {};
  const email = p.email.toLowerCase();
  await db.transaction().execute(async (t) => {
    const u = await t.selectFrom("user").select("id").where("email", "=", email).where("emailVerified", "=", false).forUpdate().executeTakeFirst();
    if (!u) return;
    await t.deleteFrom("account").where("userId", "=", u.id).where("providerId", "=", "credential").execute();
    await t.deleteFrom("session").where("userId", "=", u.id).execute();
    await t.updateTable("user").set({ emailVerified: true }).where("id", "=", u.id).execute();
  });
  return {};
}

const options = {
  appName: SITE.name,
  database: { db, type: "postgres" },
  baseURL: siteUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: NODE_ENV === "production" ? [] : ["http://localhost:*"],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    requireEmailVerification: mustConfirm,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => { await sendMail(user.email, `Reset your ${SITE.name} password`, `Open this link to choose a new password:\n${url}\n\nIt works for one hour. If you did not ask for this, ignore this email.`); },
  },
  emailVerification: {
    sendOnSignUp: mustConfirm,
    // Accounts made before email was set up never got a link, so logging in sends one.
    sendOnSignIn: mustConfirm,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => { await sendMail(user.email, `Confirm your ${SITE.name} email`, `Open this link to finish creating your account:\n${url}`); },
  },
  socialProviders: googleReady ? { google: { clientId: GOOGLE_CLIENT_ID!, clientSecret: GOOGLE_CLIENT_SECRET!, mapProfileToUser: claimByGoogle } } : {},
  user: { deleteUser: { enabled: true } },
  databaseHooks: { user: { create: { after: async (user, ctx) => {
    // An invite that cannot be counted must never stop someone from joining.
    try { await joined(user.id, ctx?.getCookie(COOKIE)); } catch (e) { console.error("Invite not counted:", (e as Error).message); }
  } } },
  // One device at a time, so a login cannot be shared. The newest one stays.
  session: { create: { after: async (s, ctx) => {
    // The admin pages open only for a login made with Google, so this remembers which ones were.
    if (ctx?.path?.startsWith("/callback/")) {
      const u = await db.selectFrom("user").select("email").where("id", "=", s.userId).executeTakeFirst();
      if (u && isAdminEmail(u.email)) await db.insertInto("admin_login").values({ sessionId: s.id }).onConflict((c) => c.doNothing()).execute();
    }
    await db.deleteFrom("session").where("userId", "=", s.userId).where("id", "!=", s.id).where("createdAt", "<=", s.createdAt).execute(); } } } },
} satisfies BetterAuthOptions;

export const auth = betterAuth(options);
const authMigrations = async () => { await (await getMigrations(options)).runMigrations(); };
export const dbReady = () => ready(authMigrations);
export const runMigrations = () => migrate(authMigrations);
