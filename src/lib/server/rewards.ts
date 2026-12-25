import { randomInt } from "node:crypto";
import { isCode, REWARDS, type Wallet } from "../rewards";
import { db } from "./db";
import { mustConfirm } from "./mail";

const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789"; // none that look alike
const newCode = () => Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
async function codeFor(userId: string) {
  const find = () => db.selectFrom("invite").select("code").where("userId", "=", userId).executeTakeFirst();
  for (let i = 0; i < 5; i++) {
    const row = await find();
    if (row) return row.code;
    await db.insertInto("invite").values({ userId, code: newCode() }).onConflict((c) => c.doNothing()).execute();
  }
  return (await find())!.code;
}
export const inviter = async (code: unknown) => (isCode(code) ? (await db.selectFrom("invite").select("userId").where("code", "=", code).executeTakeFirst())?.userId : undefined);
/** Runs once, when an account is made, so an existing account can never be counted as a new friend. */
export async function joined(friendId: string, code: unknown) {
  const userId = await inviter(code);
  if (userId && userId !== friendId) await db.insertInto("referral").values({ friendId, userId, createdAt: String(Date.now()) }).onConflict((c) => c.doNothing()).execute();
}
/** Points are worked out from the records each time, so they cannot drift from them. */
export async function points(userId: string) {
  const [friends, invited, paid] = await Promise.all([
    db.selectFrom("referral").innerJoin("user", "user.id", "referral.friendId").select("user.emailVerified").where("referral.userId", "=", userId).execute(),
    db.selectFrom("referral").select("friendId").where("friendId", "=", userId).executeTakeFirst(),
    db.selectFrom("payment").select("points").where("userId", "=", userId).where("paidAt", "is not", null).execute(),
  ]);
  // A made-up email address earns nothing once the site can send confirmation emails.
  const real = mustConfirm ? friends.filter((f) => f.emailVerified).length : friends.length;
  const earned = real * REWARDS.perFriend + (invited ? REWARDS.welcome : 0), spent = paid.reduce((n, p) => n + p.points, 0);
  return { friends: real, waiting: friends.length - real, earned, spent, points: Math.max(0, earned - spent) };
}
export const wallet = async (userId: string): Promise<Wallet> => ({ code: await codeFor(userId), ...(await points(userId)) });
