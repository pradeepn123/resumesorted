import { take, WRONG_NAME } from "@/lib/server/pay";
import { deny, sameOrigin, userFrom } from "@/lib/server/session";
/** Checks the plan and the name before a PDF is made, and counts the resume towards the pass. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed.", 403);
  const user = await userFrom(req);
  if (!user) return deny("Log in first.", 401);
  const { resumeId, name } = await req.json().catch(() => ({})) as { resumeId?: unknown; name?: unknown };
  if (typeof resumeId !== "string" || !resumeId || resumeId.length > 64) return deny("Not valid.", 400);
  const got = await take(user.id, resumeId, typeof name === "string" ? name.slice(0, 300) : "");
  return got === "ok" ? Response.json({ ok: true }) : got === "name" ? deny(WRONG_NAME, 409) : deny("Pay for this resume to download it.", 402);
}
